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
import { ChangeStatusDto } from '../common/dto/change-status.dto.js';
import { Paginated } from '../common/dto/paginated.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import { CONTENT_PUBLISHED, ContentPublishedEvent } from '../common/events/content-events.js';
import type { LocalizedText } from '../common/types/localized-text.js';
import { canEditContent, getRequiredPermission } from '../common/workflow/publication-workflow.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { ANNOUNCEMENT_PERMISSIONS } from './announcement.permissions.js';
import { toPublicAnnouncement, toStaffAnnouncement } from './dto/announcement-response.dto.js';
import { CreateAnnouncementDto } from './dto/create-announcement.dto.js';
import { ListAnnouncementsStaffQueryDto } from './dto/list-announcements-query.dto.js';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto.js';
import { Announcement } from './entities/announcement.entity.js';

type PublicAnnouncement = ReturnType<typeof toPublicAnnouncement>;
type StaffAnnouncement = ReturnType<typeof toStaffAnnouncement>;

const toLocalized = (text: LocalizedText): LocalizedText => ({
  fr: text.fr,
  ar: text.ar,
  wo: text.wo,
});

@Injectable()
export class AnnouncementsService {
  constructor(
    @InjectRepository(Announcement) private readonly repo: Repository<Announcement>,
    private readonly permissions: PermissionsService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  // ------------------------------------------------------------ lecture publique

  /** Publiées et non expirées : épinglées d'abord, puis les plus récentes. */
  async listPublic(query: PaginationQueryDto): Promise<Paginated<PublicAnnouncement>> {
    const [items, total] = await this.repo
      .createQueryBuilder('a')
      .where('a.status = :status', { status: PublicationStatus.PUBLISHED })
      .andWhere('(a.expiresAt IS NULL OR a.expiresAt > :now)', { now: new Date() })
      .orderBy('a.isPinned', 'DESC')
      .addOrderBy('a.publishedAt', 'DESC')
      .addOrderBy('a.id', 'DESC')
      .skip(query.skip)
      .take(query.limit)
      .getManyAndCount();

    return { items: items.map(toPublicAnnouncement), total, page: query.page, limit: query.limit };
  }

  async getPublic(id: number): Promise<PublicAnnouncement> {
    const announcement = await this.repo
      .createQueryBuilder('a')
      .where('a.id = :id', { id })
      .andWhere('a.status = :status', { status: PublicationStatus.PUBLISHED })
      .andWhere('(a.expiresAt IS NULL OR a.expiresAt > :now)', { now: new Date() })
      .getOne();
    if (!announcement) throw new NotFoundException('Annonce introuvable');
    return toPublicAnnouncement(announcement);
  }

  // ------------------------------------------------------------ lecture personnel

  async listStaff(query: ListAnnouncementsStaffQueryDto): Promise<Paginated<StaffAnnouncement>> {
    const qb = this.repo
      .createQueryBuilder('a')
      .orderBy('a.updatedAt', 'DESC')
      .addOrderBy('a.id', 'DESC')
      .skip(query.skip)
      .take(query.limit);
    if (query.status) qb.andWhere('a.status = :status', { status: query.status });

    const [items, total] = await qb.getManyAndCount();
    const now = new Date();
    return {
      items: items.map((a) => toStaffAnnouncement(a, now)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getStaff(id: number): Promise<StaffAnnouncement> {
    return toStaffAnnouncement(await this.getOrFail(id));
  }

  // ------------------------------------------------------------ écriture

  async create(actor: AuthUser, dto: CreateAnnouncementDto): Promise<StaffAnnouncement> {
    if (dto.isPinned) await this.assertCanPin(actor);

    const saved = await this.repo.save(
      this.repo.create({
        title: toLocalized(dto.title),
        body: toLocalized(dto.body),
        isPinned: dto.isPinned ?? false,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        status: PublicationStatus.DRAFT,
        createdById: actor.id,
      }),
    );
    return this.getStaff(saved.id);
  }

  /** `title` et `body` remplacent l'objet complet : renvoyez toutes les langues à conserver. */
  async update(actor: AuthUser, id: number, dto: UpdateAnnouncementDto): Promise<StaffAnnouncement> {
    const announcement = await this.getOrFail(id);

    const held = await this.permissions.getCodesForRole(actor.role);
    if (!canEditContent(announcement.status, held, ANNOUNCEMENT_PERMISSIONS)) {
      throw new ForbiddenException(
        'Cette annonce est publiée ou archivée : seul un administrateur peut la modifier',
      );
    }

    const changes: QueryDeepPartialEntity<Announcement> = {};
    if (dto.title !== undefined && dto.title !== null) changes.title = toLocalized(dto.title);
    if (dto.body !== undefined && dto.body !== null) changes.body = toLocalized(dto.body);
    if (dto.expiresAt !== undefined) changes.expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;
    if (dto.isPinned !== undefined && dto.isPinned !== null) {
      if (dto.isPinned !== announcement.isPinned) await this.assertCanPin(actor);
      changes.isPinned = dto.isPinned;
    }

    if (Object.keys(changes).length) await this.repo.update({ id }, changes);
    return this.getStaff(id);
  }

  async changeStatus(actor: AuthUser, id: number, dto: ChangeStatusDto): Promise<StaffAnnouncement> {
    const announcement = await this.getOrFail(id);
    if (announcement.status === dto.status) return toStaffAnnouncement(announcement);

    const required = getRequiredPermission(announcement.status, dto.status, ANNOUNCEMENT_PERMISSIONS);
    if (!required) {
      throw new BadRequestException(`Transition impossible : ${announcement.status} → ${dto.status}`);
    }
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(required)) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer ce changement de statut");
    }

    const changes: QueryDeepPartialEntity<Announcement> = { status: dto.status };
    if (dto.status === PublicationStatus.PUBLISHED) {
      if (announcement.expiresAt && announcement.expiresAt <= new Date()) {
        throw new BadRequestException("Impossible de publier : la date d'expiration est dépassée");
      }
      changes.publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
    }

    await this.repo.update({ id }, changes);
    if (dto.status === PublicationStatus.PUBLISHED && dto.notify !== false) {
      const published: ContentPublishedEvent = {
        type: 'announcement',
        id,
        title: announcement.title,
      };
      this.eventEmitter.emit(CONTENT_PUBLISHED, published);
    }
    return this.getStaff(id);
  }

  async remove(id: number): Promise<void> {
    const announcement = await this.getOrFail(id);
    if (announcement.status === PublicationStatus.PUBLISHED) {
      throw new ConflictException("Archivez ou dépubliez l'annonce avant de la supprimer");
    }
    await this.repo.softDelete({ id });
  }

  // ------------------------------------------------------------ privé

  /** Épingler met une annonce en avant pour tous : réservé à ceux qui peuvent publier. */
  private async assertCanPin(actor: AuthUser): Promise<void> {
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(PermissionCode.ANNOUNCEMENT_PUBLISH)) {
      throw new ForbiddenException('Seul un responsable pouvant publier peut épingler une annonce');
    }
  }

  private async getOrFail(id: number): Promise<Announcement> {
    const announcement = await this.repo.findOneBy({ id });
    if (!announcement) throw new NotFoundException('Annonce introuvable');
    return announcement;
  }
}
