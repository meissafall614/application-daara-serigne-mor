import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { Paginated } from '../common/dto/paginated.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import { CONTENT_PUBLISHED, ContentPublishedEvent } from '../common/events/content-events.js';
import { todayIn } from '../common/utils/today.js';
import { canEditContent, getRequiredPermission } from '../common/workflow/publication-workflow.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { ChangeScheduleStatusDto } from './dto/change-schedule-status.dto.js';
import { CreatePrayerScheduleDto } from './dto/create-prayer-schedule.dto.js';
import {
  ListSchedulesQueryDto,
  ListSchedulesStaffQueryDto,
  ScheduleScope,
} from './dto/list-schedules-query.dto.js';
import { toScheduleResponse, toStaffSchedule } from './dto/schedule-response.dto.js';
import { UpdatePrayerScheduleDto } from './dto/update-prayer-schedule.dto.js';
import { PrayerSchedule } from './entities/prayer-schedule.entity.js';
import { PrayerTime } from './entities/prayer-time.entity.js';
import { PRAYER_SCHEDULE_PERMISSIONS } from './prayer-schedule.permissions.js';
import { assertValidPeriod, defaultTitle, normalizeTimes } from './prayer-schedule.rules.js';

type ScheduleResponse = ReturnType<typeof toScheduleResponse>;
type StaffScheduleResponse = ReturnType<typeof toStaffSchedule>;

@Injectable()
export class PrayerSchedulesService {
  private readonly timezone: string;

  constructor(
    config: ConfigService,
    @InjectRepository(PrayerSchedule) private readonly repo: Repository<PrayerSchedule>,
    private readonly dataSource: DataSource,
    private readonly permissions: PermissionsService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.timezone = config.get<string>('APP_TIMEZONE', 'Africa/Dakar');
  }

  private today(): string {
    return todayIn(this.timezone);
  }

  // ------------------------------------------------------------ lecture publique

  /** Calendrier publié dont la période contient aujourd'hui ; sinon 404 (jamais un ancien calendrier). */
  async getCurrent(): Promise<ScheduleResponse> {
    const today = this.today();
    const schedule = await this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.times', 't')
      .where('s.status = :status', { status: PublicationStatus.PUBLISHED })
      .andWhere('s.startDate <= :today AND s.endDate >= :today', { today })
      .orderBy('s.startDate', 'DESC')
      .getOne();

    if (!schedule) throw new NotFoundException('Aucun calendrier de prières en vigueur');
    return toScheduleResponse(schedule, today);
  }

  /** Historique : calendriers publiés, du plus récent au plus ancien. */
  async listPublic(query: ListSchedulesQueryDto): Promise<Paginated<ScheduleResponse>> {
    const today = this.today();
    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.times', 't')
      .where('s.status = :status', { status: PublicationStatus.PUBLISHED })
      .orderBy('s.startDate', 'DESC')
      .skip(query.skip)
      .take(query.limit);

    if (query.scope === ScheduleScope.PAST) qb.andWhere('s.endDate < :today', { today });
    if (query.scope === ScheduleScope.UPCOMING) qb.andWhere('s.startDate > :today', { today });

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((s) => toScheduleResponse(s, today)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getPublic(id: number): Promise<ScheduleResponse> {
    const schedule = await this.repo.findOne({
      where: { id, status: PublicationStatus.PUBLISHED },
      relations: { times: true },
    });
    if (!schedule) throw new NotFoundException('Calendrier introuvable');
    return toScheduleResponse(schedule, this.today());
  }

  // ------------------------------------------------------------ lecture personnel

  async listStaff(query: ListSchedulesStaffQueryDto): Promise<Paginated<StaffScheduleResponse>> {
    const today = this.today();
    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.times', 't')
      .orderBy('s.startDate', 'DESC')
      .skip(query.skip)
      .take(query.limit);
    if (query.status) qb.andWhere('s.status = :status', { status: query.status });

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((s) => toStaffSchedule(s, today)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async getStaff(id: number): Promise<StaffScheduleResponse> {
    return toStaffSchedule(await this.getOrFail(id), this.today());
  }

  // ------------------------------------------------------------ écriture

  async create(actor: AuthUser, dto: CreatePrayerScheduleDto): Promise<StaffScheduleResponse> {
    const times = normalizeTimes(dto.times);
    assertValidPeriod(dto.startDate, dto.endDate);

    const saved = await this.repo.save(
      this.repo.create({
        title: dto.title ?? defaultTitle(dto.startDate, dto.endDate),
        startDate: dto.startDate,
        endDate: dto.endDate,
        status: PublicationStatus.DRAFT,
        createdById: actor.id,
        times: times.map((t) => ({ prayer: t.prayer, time: `${t.time}:00` })),
      }),
    );
    return this.getStaff(saved.id);
  }

  async update(
    actor: AuthUser,
    id: number,
    dto: UpdatePrayerScheduleDto,
  ): Promise<StaffScheduleResponse> {
    const schedule = await this.getOrFail(id);

    const held = await this.permissions.getCodesForRole(actor.role);
    if (!canEditContent(schedule.status, held, PRAYER_SCHEDULE_PERMISSIONS)) {
      throw new ForbiddenException(
        'Ce calendrier est publié ou archivé : seul un administrateur peut le modifier',
      );
    }

    const startDate = dto.startDate ?? schedule.startDate;
    const endDate = dto.endDate ?? schedule.endDate;
    if (dto.startDate !== undefined || dto.endDate !== undefined) {
      assertValidPeriod(startDate, endDate);
    }
    // Un calendrier déjà publié ne doit jamais venir chevaucher un autre calendrier publié.
    if (schedule.status === PublicationStatus.PUBLISHED) {
      await this.assertNoPublishedOverlap(startDate, endDate, id);
    }

    const times = dto.times ? normalizeTimes(dto.times) : null;

    const changes: QueryDeepPartialEntity<PrayerSchedule> = { updatedAt: new Date() };
    if (dto.title !== undefined && dto.title !== null) changes.title = dto.title;
    if (dto.startDate !== undefined && dto.startDate !== null) changes.startDate = dto.startDate;
    if (dto.endDate !== undefined && dto.endDate !== null) changes.endDate = dto.endDate;

    await this.dataSource.transaction(async (em) => {
      await em.update(PrayerSchedule, { id }, changes);
      if (times) {
        await em.delete(PrayerTime, { scheduleId: id });
        await em.insert(
          PrayerTime,
          times.map((t) => ({ scheduleId: id, prayer: t.prayer, time: `${t.time}:00` })),
        );
      }
    });

    return this.getStaff(id);
  }

  async changeStatus(
    actor: AuthUser,
    id: number,
    dto: ChangeScheduleStatusDto,
  ): Promise<StaffScheduleResponse> {
    const schedule = await this.getOrFail(id);
    if (schedule.status === dto.status) return toStaffSchedule(schedule, this.today());

    const required = getRequiredPermission(schedule.status, dto.status, PRAYER_SCHEDULE_PERMISSIONS);
    if (!required) {
      throw new BadRequestException(`Transition impossible : ${schedule.status} → ${dto.status}`);
    }
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(required)) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer ce changement de statut");
    }

    const changes: QueryDeepPartialEntity<PrayerSchedule> = { status: dto.status };
    if (dto.status === PublicationStatus.PUBLISHED) {
      await this.assertNoPublishedOverlap(schedule.startDate, schedule.endDate, id);
      changes.publishedAt = new Date();
    }

    await this.repo.update({ id }, changes);
    if (dto.status === PublicationStatus.PUBLISHED && dto.notify !== false) {
      const published: ContentPublishedEvent = {
        type: 'prayer_schedule',
        id,
        title: { fr: schedule.title },
      };
      this.eventEmitter.emit(CONTENT_PUBLISHED, published);
    }
    return this.getStaff(id);
  }

  async remove(id: number): Promise<void> {
    const schedule = await this.getOrFail(id);
    if (schedule.status === PublicationStatus.PUBLISHED) {
      throw new ConflictException('Archivez ou dépubliez le calendrier avant de le supprimer');
    }
    await this.repo.softDelete({ id });
  }

  // ------------------------------------------------------------ privé

  private async getOrFail(id: number): Promise<PrayerSchedule> {
    const schedule = await this.repo.findOne({ where: { id }, relations: { times: true } });
    if (!schedule) throw new NotFoundException('Calendrier introuvable');
    return schedule;
  }

  /** Deux périodes se chevauchent si chacune commence avant la fin de l'autre. */
  private async assertNoPublishedOverlap(
    startDate: string,
    endDate: string,
    excludeId: number,
  ): Promise<void> {
    const conflict = await this.repo
      .createQueryBuilder('s')
      .where('s.status = :status', { status: PublicationStatus.PUBLISHED })
      .andWhere('s.startDate <= :endDate AND s.endDate >= :startDate', { startDate, endDate })
      .andWhere('s.id != :excludeId', { excludeId })
      .getOne();

    if (conflict) {
      throw new ConflictException(
        `Chevauchement avec le calendrier publié « ${conflict.title} » (${conflict.startDate} au ${conflict.endDate}). Archivez-le ou ajustez les dates.`,
      );
    }
  }
}
