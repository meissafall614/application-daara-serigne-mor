import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { CategoriesService } from '../categories/categories.service.js';
import { CategoryType } from '../categories/enums/category-type.enum.js';
import { ChangeStatusDto } from '../common/dto/change-status.dto.js';
import { Paginated } from '../common/dto/paginated.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import { CONTENT_PUBLISHED, ContentPublishedEvent } from '../common/events/content-events.js';
import { canEditContent, getRequiredPermission } from '../common/workflow/publication-workflow.js';
import { MediaKind } from '../media/enums/media.enums.js';
import { MediaService } from '../media/media.service.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { CreateVideoDto } from './dto/create-video.dto.js';
import { ListVideosQueryDto, ListVideosStaffQueryDto } from './dto/list-videos-query.dto.js';
import { UpdateVideoDto } from './dto/update-video.dto.js';
import { toPublicVideo, toStaffVideo } from './dto/video-response.dto.js';
import { Video } from './entities/video.entity.js';
import { VideoSource } from './enums/video-source.enum.js';
import { VIDEO_PERMISSIONS } from './video.permissions.js';
import { parseExternalVideoUrl } from './video-url.js';

type PublicVideo = ReturnType<typeof toPublicVideo>;
type StaffVideo = ReturnType<typeof toStaffVideo>;

@Injectable()
export class VideosService {
  constructor(
    @InjectRepository(Video) private readonly repo: Repository<Video>,
    private readonly categories: CategoriesService,
    private readonly media: MediaService,
    private readonly permissions: PermissionsService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  // ------------------------------------------------------------ lecture publique

  async listPublic(query: ListVideosQueryDto): Promise<Paginated<PublicVideo>> {
    const qb = this.buildListQuery(query).andWhere('v.status = :status', {
      status: PublicationStatus.PUBLISHED,
    });
    qb.orderBy('v.publishedAt', 'DESC').addOrderBy('v.id', 'DESC');

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toPublicVideo), total, page: query.page, limit: query.limit };
  }

  async getPublic(id: number): Promise<PublicVideo> {
    const video = await this.repo.findOne({
      where: { id, status: PublicationStatus.PUBLISHED },
      relations: { category: true },
    });
    if (!video) throw new NotFoundException('Vidéo introuvable');
    return toPublicVideo(video);
  }

  // ------------------------------------------------------------ lecture personnel

  async listStaff(query: ListVideosStaffQueryDto): Promise<Paginated<StaffVideo>> {
    const qb = this.buildListQuery(query);
    if (query.status) qb.andWhere('v.status = :status', { status: query.status });
    qb.orderBy('v.updatedAt', 'DESC').addOrderBy('v.id', 'DESC');

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toStaffVideo), total, page: query.page, limit: query.limit };
  }

  async getStaff(id: number): Promise<StaffVideo> {
    return toStaffVideo(await this.getOrFail(id));
  }

  // ------------------------------------------------------------ écriture

  async create(actor: AuthUser, dto: CreateVideoDto): Promise<StaffVideo> {
    await this.categories.assertUsable(dto.categoryId, CategoryType.VIDEO);

    // Un seul des deux champs source est conservé, selon le mode choisi.
    const fileId = dto.source === VideoSource.UPLOAD ? (dto.fileId ?? null) : null;
    const externalUrl = dto.source === VideoSource.EXTERNAL ? (dto.externalUrl ?? null) : null;
    await this.validateSource(dto.source, fileId, externalUrl);
    if (dto.thumbnailId) await this.media.assertKind(dto.thumbnailId, MediaKind.IMAGE);

    const saved = await this.repo.save(
      this.repo.create({
        title: dto.title,
        description: dto.description ?? null,
        categoryId: dto.categoryId,
        language: dto.language,
        source: dto.source,
        fileId,
        externalUrl,
        thumbnailId: dto.thumbnailId ?? null,
        durationSeconds: dto.durationSeconds ?? null,
        status: PublicationStatus.DRAFT,
        createdById: actor.id,
      }),
    );
    return this.getStaff(saved.id);
  }

  async update(actor: AuthUser, id: number, dto: UpdateVideoDto): Promise<StaffVideo> {
    const video = await this.getOrFail(id);

    const held = await this.permissions.getCodesForRole(actor.role);
    if (!canEditContent(video.status, held, VIDEO_PERMISSIONS)) {
      throw new ForbiddenException(
        'Cette vidéo est publiée ou archivée : vous ne pouvez pas la modifier',
      );
    }

    const changes: QueryDeepPartialEntity<Video> = {};

    if (dto.title !== undefined && dto.title !== null) changes.title = dto.title;
    if (dto.language !== undefined && dto.language !== null) changes.language = dto.language;
    if (dto.description !== undefined) changes.description = dto.description ?? null;
    if (dto.durationSeconds !== undefined) changes.durationSeconds = dto.durationSeconds ?? null;

    if (dto.categoryId !== undefined && dto.categoryId !== null) {
      await this.categories.assertUsable(dto.categoryId, CategoryType.VIDEO);
      changes.categoryId = dto.categoryId;
    }

    // État final de la source, validé dans son ensemble
    const source = dto.source ?? video.source;
    let fileId = dto.fileId !== undefined ? (dto.fileId ?? null) : video.fileId;
    let externalUrl = dto.externalUrl !== undefined ? (dto.externalUrl ?? null) : video.externalUrl;
    if (source === VideoSource.UPLOAD) externalUrl = null;
    else fileId = null;
    await this.validateSource(source, fileId, externalUrl);
    changes.source = source;
    changes.fileId = fileId;
    changes.externalUrl = externalUrl;

    let thumbnailId = video.thumbnailId;
    if (dto.thumbnailId !== undefined) {
      thumbnailId = dto.thumbnailId ?? null;
      if (thumbnailId) await this.media.assertKind(thumbnailId, MediaKind.IMAGE);
      changes.thumbnailId = thumbnailId;
    }

    await this.repo.update({ id }, changes);
    await this.media.refreshVisibility([video.fileId, video.thumbnailId, fileId, thumbnailId]);
    return this.getStaff(id);
  }

  async changeStatus(actor: AuthUser, id: number, dto: ChangeStatusDto): Promise<StaffVideo> {
    const video = await this.getOrFail(id);
    if (video.status === dto.status) return toStaffVideo(video);

    const required = getRequiredPermission(video.status, dto.status, VIDEO_PERMISSIONS);
    if (!required) {
      throw new BadRequestException(`Transition impossible : ${video.status} → ${dto.status}`);
    }
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(required)) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer ce changement de statut");
    }

    const changes: QueryDeepPartialEntity<Video> = { status: dto.status };
    if (dto.status === PublicationStatus.PUBLISHED) {
      if (!video.category?.isActive) {
        throw new BadRequestException('Impossible de publier : la catégorie est inactive');
      }
      changes.publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
    }

    await this.repo.update({ id }, changes);
    await this.media.refreshVisibility([video.fileId, video.thumbnailId]);
    if (dto.status === PublicationStatus.PUBLISHED && dto.notify !== false) {
      const published: ContentPublishedEvent = {
        type: 'video',
        id,
        title: { fr: video.title, ar: video.title },
      };
      this.eventEmitter.emit(CONTENT_PUBLISHED, published);
    }
    return this.getStaff(id);
  }

  async remove(id: number): Promise<void> {
    const video = await this.getOrFail(id);
    if (video.status === PublicationStatus.PUBLISHED) {
      throw new ConflictException('Archivez ou dépubliez la vidéo avant de la supprimer');
    }
    await this.repo.softDelete({ id });
  }

  // ------------------------------------------------------------ privé

  private async validateSource(
    source: VideoSource,
    fileId: number | null,
    externalUrl: string | null,
  ): Promise<void> {
    if (source === VideoSource.UPLOAD) {
      if (!fileId) throw new BadRequestException('Une vidéo hébergée exige un fichier vidéo (fileId)');
      await this.media.assertKind(fileId, MediaKind.VIDEO);
      return;
    }
    if (!externalUrl) throw new BadRequestException('Une vidéo externe exige un lien (externalUrl)');
    if (!parseExternalVideoUrl(externalUrl)) {
      throw new BadRequestException(
        'Lien non autorisé : seuls YouTube, Vimeo et Facebook en https sont acceptés',
      );
    }
  }

  private buildListQuery(query: ListVideosQueryDto) {
    const qb = this.repo
      .createQueryBuilder('v')
      .innerJoinAndSelect('v.category', 'c')
      .skip(query.skip)
      .take(query.limit);

    if (query.search) {
      const term = query.search.replace(/[%_\\]/g, '\\$&');
      qb.andWhere('v.title LIKE :search', { search: `%${term}%` });
    }
    if (query.categoryId) qb.andWhere('v.categoryId = :categoryId', { categoryId: query.categoryId });
    if (query.language) qb.andWhere('v.language = :language', { language: query.language });
    return qb;
  }

  private async getOrFail(id: number): Promise<Video> {
    const video = await this.repo.findOne({ where: { id }, relations: { category: true } });
    if (!video) throw new NotFoundException('Vidéo introuvable');
    return video;
  }
}
