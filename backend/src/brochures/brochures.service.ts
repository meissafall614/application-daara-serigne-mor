import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { CategoriesService } from '../categories/categories.service.js';
import { CategoryType } from '../categories/enums/category-type.enum.js';
import { Paginated } from '../common/dto/paginated.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import { slugify } from '../common/utils/slugify.js';
import { canEditContent, getRequiredPermission } from '../common/workflow/publication-workflow.js';
import { MediaKind, MediaVisibility } from '../media/enums/media.enums.js';
import { MediaService } from '../media/media.service.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { BROCHURE_PERMISSIONS } from './brochure.permissions.js';
import { toPublicBrochure, toStaffBrochure } from './dto/brochure-response.dto.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateBrochureDto } from './dto/create-brochure.dto.js';
import { ListBrochuresQueryDto, ListBrochuresStaffQueryDto } from './dto/list-brochures-query.dto.js';
import { UpdateBrochureDto } from './dto/update-brochure.dto.js';
import { Brochure } from './entities/brochure.entity.js';

type PublicBrochure = ReturnType<typeof toPublicBrochure>;
type StaffBrochure = ReturnType<typeof toStaffBrochure>;

@Injectable()
export class BrochuresService {
  constructor(
    @InjectRepository(Brochure) private readonly repo: Repository<Brochure>,
    private readonly categories: CategoriesService,
    private readonly media: MediaService,
    private readonly permissions: PermissionsService,
  ) {}

  // ------------------------------------------------------------ lecture publique

  async listPublic(query: ListBrochuresQueryDto): Promise<Paginated<PublicBrochure>> {
    const qb = this.buildListQuery(query).andWhere('b.status = :status', {
      status: PublicationStatus.PUBLISHED,
    });
    qb.orderBy('b.publishedAt', 'DESC').addOrderBy('b.id', 'DESC');

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toPublicBrochure), total, page: query.page, limit: query.limit };
  }

  async getPublic(id: number): Promise<PublicBrochure> {
    return toPublicBrochure(await this.getPublishedOrFail(id));
  }

  async download(id: number): Promise<StreamableFile> {
    const brochure = await this.getPublishedOrFail(id);
    const file = await this.media.getOrFail(brochure.fileId);
    const stream = await this.media.stream(
      file,
      'attachment',
      `${slugify(brochure.title) || 'brochure'}.pdf`,
    );
    await this.repo.increment({ id }, 'downloadCount', 1);
    return stream;
  }

  // ------------------------------------------------------------ lecture personnel

  async listStaff(query: ListBrochuresStaffQueryDto): Promise<Paginated<StaffBrochure>> {
    const qb = this.buildListQuery(query);
    if (query.status) qb.andWhere('b.status = :status', { status: query.status });
    qb.orderBy('b.updatedAt', 'DESC').addOrderBy('b.id', 'DESC');

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toStaffBrochure), total, page: query.page, limit: query.limit };
  }

  async getStaff(id: number): Promise<StaffBrochure> {
    return toStaffBrochure(await this.getOrFail(id));
  }

  // ------------------------------------------------------------ écriture

  async create(actor: AuthUser, dto: CreateBrochureDto): Promise<StaffBrochure> {
    await this.categories.assertUsable(dto.categoryId, CategoryType.BROCHURE);
    await this.media.assertKind(dto.fileId, MediaKind.PDF);
    if (dto.coverId) await this.media.assertKind(dto.coverId, MediaKind.IMAGE);

    const saved = await this.repo.save(
      this.repo.create({
        title: dto.title,
        description: dto.description ?? null,
        categoryId: dto.categoryId,
        language: dto.language,
        fileId: dto.fileId,
        coverId: dto.coverId ?? null,
        pageCount: dto.pageCount ?? null,
        status: PublicationStatus.DRAFT,
        createdById: actor.id,
      }),
    );
    return this.getStaff(saved.id);
  }

  async update(actor: AuthUser, id: number, dto: UpdateBrochureDto): Promise<StaffBrochure> {
    const brochure = await this.getOrFail(id);

    const held = await this.permissions.getCodesForRole(actor.role);
    if (!canEditContent(brochure.status, held, BROCHURE_PERMISSIONS)) {
      throw new ForbiddenException(
        'Cette brochure est publiée ou archivée : seul un administrateur peut la modifier',
      );
    }

    const changes: QueryDeepPartialEntity<Brochure> = {};

    if (dto.title !== undefined && dto.title !== null) changes.title = dto.title;
    if (dto.language !== undefined && dto.language !== null) changes.language = dto.language;
    if (dto.description !== undefined) changes.description = dto.description ?? null;
    if (dto.pageCount !== undefined) changes.pageCount = dto.pageCount ?? null;

    if (dto.categoryId !== undefined && dto.categoryId !== null) {
      await this.categories.assertUsable(dto.categoryId, CategoryType.BROCHURE);
      changes.categoryId = dto.categoryId;
    }
    if (dto.fileId !== undefined && dto.fileId !== null) {
      await this.media.assertKind(dto.fileId, MediaKind.PDF);
      changes.fileId = dto.fileId;
    }
    if (dto.coverId !== undefined) {
      if (dto.coverId) await this.media.assertKind(dto.coverId, MediaKind.IMAGE);
      changes.coverId = dto.coverId ?? null;
    }

    if (Object.keys(changes).length) {
      await this.repo.update({ id }, changes);
      await this.refreshMediaVisibility([
        brochure.fileId,
        brochure.coverId,
        dto.fileId,
        dto.coverId,
      ]);
    }
    return this.getStaff(id);
  }

  async changeStatus(actor: AuthUser, id: number, dto: ChangeStatusDto): Promise<StaffBrochure> {
    const brochure = await this.getOrFail(id);
    if (brochure.status === dto.status) return toStaffBrochure(brochure);

    const required = getRequiredPermission(brochure.status, dto.status, BROCHURE_PERMISSIONS);
    if (!required) {
      throw new BadRequestException(
        `Transition impossible : ${brochure.status} → ${dto.status}`,
      );
    }
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(required)) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer ce changement de statut");
    }

    const changes: QueryDeepPartialEntity<Brochure> = { status: dto.status };
    if (dto.status === PublicationStatus.PUBLISHED) {
      if (!brochure.category?.isActive) {
        throw new BadRequestException('Impossible de publier : la catégorie est inactive');
      }
      changes.publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
    }

    await this.repo.update({ id }, changes);
    await this.refreshMediaVisibility([brochure.fileId, brochure.coverId]);
    return this.getStaff(id);
  }

  async remove(id: number): Promise<void> {
    const brochure = await this.getOrFail(id);
    if (brochure.status === PublicationStatus.PUBLISHED) {
      throw new ConflictException('Archivez ou dépubliez la brochure avant de la supprimer');
    }
    await this.repo.softDelete({ id });
  }

  // ------------------------------------------------------------ privé

  private buildListQuery(query: ListBrochuresQueryDto) {
    const qb = this.repo
      .createQueryBuilder('b')
      .innerJoinAndSelect('b.category', 'c')
      .skip(query.skip)
      .take(query.limit);

    if (query.search) {
      const term = query.search.replace(/[%_\\]/g, '\\$&');
      qb.andWhere('b.title LIKE :search', { search: `%${term}%` });
    }
    if (query.categoryId) qb.andWhere('b.categoryId = :categoryId', { categoryId: query.categoryId });
    if (query.language) qb.andWhere('b.language = :language', { language: query.language });
    return qb;
  }

  private async getOrFail(id: number): Promise<Brochure> {
    const brochure = await this.repo.findOne({ where: { id }, relations: { category: true } });
    if (!brochure) throw new NotFoundException('Brochure introuvable');
    return brochure;
  }

  private async getPublishedOrFail(id: number): Promise<Brochure> {
    const brochure = await this.repo.findOne({
      where: { id, status: PublicationStatus.PUBLISHED },
      relations: { category: true },
    });
    if (!brochure) throw new NotFoundException('Brochure introuvable');
    return brochure;
  }

  /**
   * Un fichier est public si et seulement si au moins une brochure publiée l'utilise.
   * Recalculé à partir des données réelles après chaque changement.
   */
  private async refreshMediaVisibility(ids: Array<number | null | undefined>): Promise<void> {
    for (const mediaId of new Set(ids.filter((v): v is number => !!v))) {
      const usedByPublished = await this.repo
        .createQueryBuilder('b')
        .where('b.status = :status', { status: PublicationStatus.PUBLISHED })
        .andWhere('(b.fileId = :mediaId OR b.coverId = :mediaId)', { mediaId })
        .getCount();

      await this.media.setVisibility(
        mediaId,
        usedByPublished > 0 ? MediaVisibility.PUBLIC : MediaVisibility.PRIVATE,
      );
    }
  }
}
