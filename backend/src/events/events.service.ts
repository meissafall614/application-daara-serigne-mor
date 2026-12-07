import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { StatusOnlyDto } from '../common/dto/change-status.dto.js';
import { Paginated } from '../common/dto/paginated.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import {
  CONTENT_EVENT_CANCELLED,
  CONTENT_PUBLISHED,
  ContentPublishedEvent,
} from '../common/events/content-events.js';
import type { LocalizedText } from '../common/types/localized-text.js';
import { canEditContent, getRequiredPermission } from '../common/workflow/publication-workflow.js';
import { MediaKind } from '../media/enums/media.enums.js';
import { MediaService } from '../media/media.service.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { toPublicEvent, toStaffEvent } from './dto/event-response.dto.js';
import { ListEventsQueryDto, ListEventsStaffQueryDto } from './dto/list-events-query.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { CalendarEvent } from './entities/calendar-event.entity.js';
import { EventStatus, EventType } from './enums/event.enums.js';
import { EVENT_PERMISSIONS } from './event.permissions.js';
import {
  assertCoordinates,
  assertValidDates,
  computeEventStatus,
  DEFAULT_EVENT_DURATION_HOURS,
} from './event.rules.js';

type PublicEvent = ReturnType<typeof toPublicEvent>;
type StaffEvent = ReturnType<typeof toStaffEvent>;

interface ListFilters {
  search?: string;
  type?: EventType;
  eventStatus?: EventStatus;
  skip: number;
  limit: number;
}

const toLocalized = (text: LocalizedText): LocalizedText => ({
  fr: text.fr,
  ar: text.ar,
  wo: text.wo,
});

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @InjectRepository(CalendarEvent) private readonly repo: Repository<CalendarEvent>,
    private readonly media: MediaService,
    private readonly permissions: PermissionsService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  // ------------------------------------------------------------ tâche planifiée

  /**
   * Fait avancer les statuts avec le temps (appelée chaque minute et au démarrage).
   * Les événements annulés ne changent jamais.
   */
  async syncStatuses(now: Date = new Date()): Promise<{ finished: number; ongoing: number }> {
    const end = `COALESCE(ends_at, DATE_ADD(starts_at, INTERVAL ${DEFAULT_EVENT_DURATION_HOURS} HOUR))`;

    const finished = await this.repo
      .createQueryBuilder()
      .update(CalendarEvent)
      .set({ eventStatus: EventStatus.FINISHED })
      .where('event_status IN (:...from)', { from: [EventStatus.UPCOMING, EventStatus.ONGOING] })
      .andWhere('deleted_at IS NULL')
      .andWhere(`${end} <= :now`, { now })
      .execute();

    const ongoing = await this.repo
      .createQueryBuilder()
      .update(CalendarEvent)
      .set({ eventStatus: EventStatus.ONGOING })
      .where('event_status = :from', { from: EventStatus.UPCOMING })
      .andWhere('deleted_at IS NULL')
      .andWhere('starts_at <= :now', { now })
      .andWhere(`${end} > :now`, { now })
      .execute();

    const result = { finished: finished.affected ?? 0, ongoing: ongoing.affected ?? 0 };
    if (result.finished || result.ongoing) {
      this.logger.log(
        `Statuts d'événements mis à jour : ${result.ongoing} en cours, ${result.finished} terminé(s)`,
      );
    }
    return result;
  }

  // ------------------------------------------------------------ lecture publique

  async listPublic(query: ListEventsQueryDto): Promise<Paginated<PublicEvent>> {
    const qb = this.buildListQuery({
      search: query.search,
      type: query.type,
      eventStatus: query.status,
      skip: query.skip,
      limit: query.limit,
    }).andWhere('e.status = :status', { status: PublicationStatus.PUBLISHED });

    // À venir / en cours : le plus proche d'abord. Terminés / annulés : le plus récent d'abord.
    const ascending = query.status === EventStatus.UPCOMING || query.status === EventStatus.ONGOING;
    qb.orderBy('e.startsAt', ascending ? 'ASC' : 'DESC').addOrderBy('e.id', ascending ? 'ASC' : 'DESC');

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toPublicEvent), total, page: query.page, limit: query.limit };
  }

  async getPublic(id: number): Promise<PublicEvent> {
    const event = await this.repo.findOneBy({ id, status: PublicationStatus.PUBLISHED });
    if (!event) throw new NotFoundException('Événement introuvable');
    return toPublicEvent(event);
  }

  // ------------------------------------------------------------ lecture personnel

  async listStaff(query: ListEventsStaffQueryDto): Promise<Paginated<StaffEvent>> {
    const qb = this.buildListQuery({
      search: query.search,
      type: query.type,
      eventStatus: query.eventStatus,
      skip: query.skip,
      limit: query.limit,
    });
    if (query.status) qb.andWhere('e.status = :status', { status: query.status });
    qb.orderBy('e.startsAt', 'DESC').addOrderBy('e.id', 'DESC');

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toStaffEvent), total, page: query.page, limit: query.limit };
  }

  async getStaff(id: number): Promise<StaffEvent> {
    return toStaffEvent(await this.getOrFail(id));
  }

  // ------------------------------------------------------------ écriture

  async create(actor: AuthUser, dto: CreateEventDto): Promise<StaffEvent> {
    const startsAt = new Date(dto.startsAt);
    const endsAt = dto.endsAt ? new Date(dto.endsAt) : null;
    assertValidDates(startsAt, endsAt);

    const latitude = dto.latitude ?? null;
    const longitude = dto.longitude ?? null;
    assertCoordinates(latitude, longitude);

    if (dto.posterId) await this.media.assertKind(dto.posterId, MediaKind.IMAGE);

    const saved = await this.repo.save(
      this.repo.create({
        type: dto.type,
        title: toLocalized(dto.title),
        description: dto.description ? toLocalized(dto.description) : null,
        posterId: dto.posterId ?? null,
        startsAt,
        endsAt,
        locationName: dto.locationName,
        latitude,
        longitude,
        eventStatus: computeEventStatus(startsAt, endsAt, new Date()),
        status: PublicationStatus.DRAFT,
        createdById: actor.id,
      }),
    );
    return this.getStaff(saved.id);
  }

  /** `title` et `description` remplacent l'objet complet : renvoyez toutes les langues à conserver. */
  async update(actor: AuthUser, id: number, dto: UpdateEventDto): Promise<StaffEvent> {
    const event = await this.getOrFail(id);

    const held = await this.permissions.getCodesForRole(actor.role);
    if (!canEditContent(event.status, held, EVENT_PERMISSIONS)) {
      throw new ForbiddenException(
        'Cet événement est publié ou archivé : seul un administrateur peut le modifier',
      );
    }

    const changes: QueryDeepPartialEntity<CalendarEvent> = {};

    if (dto.type !== undefined && dto.type !== null) changes.type = dto.type;
    if (dto.title !== undefined && dto.title !== null) changes.title = toLocalized(dto.title);
    if (dto.description !== undefined) {
      changes.description = dto.description ? toLocalized(dto.description) : null;
    }
    if (dto.locationName !== undefined && dto.locationName !== null) {
      changes.locationName = dto.locationName;
    }

    // Dates : validées dans leur ensemble, le statut temporel est recalculé tout de suite.
    const startsAt = dto.startsAt ? new Date(dto.startsAt) : event.startsAt;
    const endsAt =
      dto.endsAt !== undefined ? (dto.endsAt ? new Date(dto.endsAt) : null) : event.endsAt;
    assertValidDates(startsAt, endsAt);
    if (dto.startsAt) changes.startsAt = startsAt;
    if (dto.endsAt !== undefined) changes.endsAt = endsAt;
    if (event.eventStatus !== EventStatus.CANCELLED) {
      changes.eventStatus = computeEventStatus(startsAt, endsAt, new Date());
    }

    // Coordonnées : les deux ou aucune
    const latitude = dto.latitude !== undefined ? (dto.latitude ?? null) : event.latitude;
    const longitude = dto.longitude !== undefined ? (dto.longitude ?? null) : event.longitude;
    assertCoordinates(latitude, longitude);
    if (dto.latitude !== undefined) changes.latitude = latitude;
    if (dto.longitude !== undefined) changes.longitude = longitude;

    if (dto.posterId !== undefined) {
      if (dto.posterId) await this.media.assertKind(dto.posterId, MediaKind.IMAGE);
      changes.posterId = dto.posterId ?? null;
    }

    if (Object.keys(changes).length) {
      await this.repo.update({ id }, changes);
      await this.media.refreshVisibility([event.posterId, dto.posterId]);
    }
    return this.getStaff(id);
  }

  async changeStatus(actor: AuthUser, id: number, dto: StatusOnlyDto): Promise<StaffEvent> {
    const event = await this.getOrFail(id);
    if (event.status === dto.status) return toStaffEvent(event);

    const required = getRequiredPermission(event.status, dto.status, EVENT_PERMISSIONS);
    if (!required) {
      throw new BadRequestException(`Transition impossible : ${event.status} → ${dto.status}`);
    }
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(required)) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer ce changement de statut");
    }

    await this.repo.update({ id }, { status: dto.status });
    await this.media.refreshVisibility([event.posterId]);
    if (dto.status === PublicationStatus.PUBLISHED && dto.notify !== false) {
      const published: ContentPublishedEvent = { type: 'event', id, title: event.title };
      this.eventEmitter.emit(CONTENT_PUBLISHED, published);
    }
    return this.getStaff(id);
  }

  /** Annuler ou rétablir un événement publié. Rétablir recalcule le statut d'après les dates. */
  async setCancellation(id: number, cancelled: boolean): Promise<StaffEvent> {
    const event = await this.getOrFail(id);
    if (event.status !== PublicationStatus.PUBLISHED) {
      throw new BadRequestException('Seul un événement publié peut être annulé ou rétabli');
    }

    const eventStatus = cancelled
      ? EventStatus.CANCELLED
      : computeEventStatus(event.startsAt, event.endsAt, new Date());

    await this.repo.update({ id }, { eventStatus });
    if (cancelled) {
      const payload: ContentPublishedEvent = { type: 'event', id, title: event.title };
      this.eventEmitter.emit(CONTENT_EVENT_CANCELLED, payload);
    }
    return this.getStaff(id);
  }

  async remove(id: number): Promise<void> {
    const event = await this.getOrFail(id);
    if (event.status === PublicationStatus.PUBLISHED) {
      throw new ConflictException("Archivez ou dépubliez l'événement avant de le supprimer");
    }
    await this.repo.softDelete({ id });
  }

  // ------------------------------------------------------------ privé

  private buildListQuery(filters: ListFilters) {
    const qb = this.repo.createQueryBuilder('e').skip(filters.skip).take(filters.limit);

    if (filters.eventStatus) qb.andWhere('e.eventStatus = :eventStatus', { eventStatus: filters.eventStatus });
    if (filters.type) qb.andWhere('e.type = :type', { type: filters.type });
    if (filters.search) {
      const term = filters.search.replace(/[%_\\]/g, '\\$&');
      qb.andWhere(
        `CONCAT_WS(' ', JSON_UNQUOTE(JSON_EXTRACT(e.title, '$.fr')), JSON_UNQUOTE(JSON_EXTRACT(e.title, '$.ar')), JSON_UNQUOTE(JSON_EXTRACT(e.title, '$.wo'))) LIKE :search`,
        { search: `%${term}%` },
      );
    }
    return qb;
  }

  private async getOrFail(id: number): Promise<CalendarEvent> {
    const event = await this.repo.findOneBy({ id });
    if (!event) throw new NotFoundException('Événement introuvable');
    return event;
  }
}
