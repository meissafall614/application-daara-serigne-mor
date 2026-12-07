import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { AuthUser } from '../auth/types/auth.types.js';
import { Paginated } from '../common/dto/paginated.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import type { LocalizedText } from '../common/types/localized-text.js';
import { Role } from '../roles/entities/role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { CreateNotificationDto, ListNotificationsQueryDto } from './dto/notification.dto.js';
import { toStaffNotification } from './dto/notification-response.dto.js';
import { AppNotification } from './entities/app-notification.entity.js';
import { DeepLinkPayload, NotificationAudience, NotificationType } from './enums/notification.enums.js';
import { buildContentNotification, ContentNotificationKind } from './notification-templates.js';
import { PushService } from './push.service.js';

/** Durée de visibilité d'une notification dans la boîte de réception. */
const INBOX_DAYS = 90;
/** Une même publication n'est pas notifiée deux fois dans cette fenêtre. */
const DEDUP_HOURS = 24;

/** Notifications visibles par un utilisateur : paramètres = [date minimale, nom du rôle, id utilisateur]. */
const VISIBLE_SQL = `n.created_at > ? AND (
  n.audience IN ('all', 'members')
  OR (n.audience = 'role' AND n.target_role_id = (SELECT id FROM roles WHERE name = ?))
  OR (n.audience = 'user' AND n.target_user_id = ?)
)`;

const parseJson = <T>(value: unknown): T =>
  (typeof value === 'string' ? JSON.parse(value) : value) as T;

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(AppNotification) private readonly repo: Repository<AppNotification>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly push: PushService,
  ) {}

  // ------------------------------------------------------------ envoi

  /** Notification manuelle. L'envoi push se fait en arrière-plan : la réponse n'attend pas Expo. */
  async create(actor: AuthUser, dto: CreateNotificationDto) {
    let targetRoleId: number | null = null;
    let targetUserId: number | null = null;

    if (dto.audience === NotificationAudience.ROLE) {
      if (!dto.targetRole) throw new BadRequestException('Précisez le rôle ciblé (targetRole)');
      const role = await this.roles.findOneBy({ name: dto.targetRole });
      if (!role) throw new BadRequestException('Rôle introuvable');
      targetRoleId = role.id;
    } else if (dto.targetRole) {
      throw new BadRequestException('targetRole n’est utilisable qu’avec audience = role');
    }

    if (dto.audience === NotificationAudience.USER) {
      if (!dto.targetUserId) throw new BadRequestException('Précisez l’utilisateur ciblé (targetUserId)');
      if (!(await this.users.existsBy({ id: dto.targetUserId }))) {
        throw new BadRequestException('Utilisateur introuvable');
      }
      targetUserId = dto.targetUserId;
    } else if (dto.targetUserId) {
      throw new BadRequestException('targetUserId n’est utilisable qu’avec audience = user');
    }

    const saved = await this.repo.save(
      this.repo.create({
        type: dto.type,
        title: { fr: dto.title.fr, ar: dto.title.ar, wo: dto.title.wo },
        body: { fr: dto.body.fr, ar: dto.body.ar, wo: dto.body.wo },
        audience: dto.audience,
        targetRoleId,
        targetUserId,
        payload: dto.payload ? { screen: dto.payload.screen, id: dto.payload.id } : null,
        createdById: actor.id,
      }),
    );

    void this.push.deliver(saved);
    return { ...toStaffNotification(saved), pushStatus: 'queued' as const };
  }

  /** Notification automatique à la publication (ou à l'annulation) d'un contenu. */
  async notifyContent(kind: ContentNotificationKind, id: number, title: LocalizedText): Promise<void> {
    const built = buildContentNotification(kind, id, title);

    if (await this.existsRecent(built.type, built.payload)) {
      this.logger.debug(`Notification ${built.type} #${id} déjà envoyée récemment : ignorée`);
      return;
    }

    const saved = await this.repo.save(
      this.repo.create({
        type: built.type,
        title: built.title,
        body: built.body,
        audience: NotificationAudience.ALL,
        payload: built.payload,
        createdById: null,
      }),
    );
    await this.push.deliver(saved);
  }

  async listStaff(query: PaginationQueryDto): Promise<Paginated<ReturnType<typeof toStaffNotification>>> {
    const [items, total] = await this.repo.findAndCount({
      order: { createdAt: 'DESC', id: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });
    return { items: items.map(toStaffNotification), total, page: query.page, limit: query.limit };
  }

  // ------------------------------------------------------------ boîte de réception

  async listInbox(user: AuthUser, query: ListNotificationsQueryDto) {
    const visible = this.visibleParams(user);
    const from = `FROM notifications n
      LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = ?
      WHERE ${VISIBLE_SQL} ${query.unreadOnly ? 'AND r.notification_id IS NULL' : ''}`;

    const rows: Array<Record<string, unknown>> = await this.dataSource.query(
      `SELECT n.id, n.type, n.title, n.body, n.payload, n.created_at AS createdAt, r.read_at AS readAt
       ${from} ORDER BY n.created_at DESC, n.id DESC LIMIT ? OFFSET ?`,
      [user.id, ...visible, query.limit, query.skip],
    );
    const [{ total }] = await this.dataSource.query(`SELECT COUNT(*) AS total ${from}`, [
      user.id,
      ...visible,
    ]);

    const items = rows.map((row) => ({
      id: row.id as number,
      type: row.type as NotificationType,
      title: parseJson<LocalizedText>(row.title),
      body: parseJson<LocalizedText>(row.body),
      payload: row.payload ? parseJson<DeepLinkPayload>(row.payload) : null,
      createdAt: row.createdAt as Date,
      isRead: row.readAt !== null,
      readAt: (row.readAt as Date | null) ?? null,
    }));

    return { items, total: Number(total), page: query.page, limit: query.limit };
  }

  async unreadCount(user: AuthUser): Promise<{ count: number }> {
    const [{ count }] = await this.dataSource.query(
      `SELECT COUNT(*) AS count FROM notifications n
       LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = ?
       WHERE ${VISIBLE_SQL} AND r.notification_id IS NULL`,
      [user.id, ...this.visibleParams(user)],
    );
    return { count: Number(count) };
  }

  /** Idempotent. */
  async markRead(user: AuthUser, id: number): Promise<void> {
    const visible = await this.dataSource.query(
      `SELECT n.id FROM notifications n WHERE n.id = ? AND ${VISIBLE_SQL}`,
      [id, ...this.visibleParams(user)],
    );
    if (!visible.length) throw new NotFoundException('Notification introuvable');

    await this.dataSource.query(
      'INSERT IGNORE INTO notification_reads (notification_id, user_id, read_at) VALUES (?, ?, ?)',
      [id, user.id, new Date()],
    );
  }

  async markAllRead(user: AuthUser): Promise<void> {
    await this.dataSource.query(
      `INSERT IGNORE INTO notification_reads (notification_id, user_id, read_at)
       SELECT n.id, ?, ? FROM notifications n WHERE ${VISIBLE_SQL}`,
      [user.id, new Date(), ...this.visibleParams(user)],
    );
  }

  // ------------------------------------------------------------ privé

  private visibleParams(user: AuthUser): [Date, string, number] {
    return [new Date(Date.now() - INBOX_DAYS * 86_400_000), user.role, user.id];
  }

  private async existsRecent(type: NotificationType, payload: DeepLinkPayload): Promise<boolean> {
    const count = await this.repo
      .createQueryBuilder('n')
      .where('n.type = :type', { type })
      .andWhere('n.createdAt > :since', { since: new Date(Date.now() - DEDUP_HOURS * 3_600_000) })
      .andWhere("JSON_UNQUOTE(JSON_EXTRACT(n.payload, '$.screen')) = :screen", {
        screen: payload.screen,
      })
      .andWhere("JSON_UNQUOTE(JSON_EXTRACT(n.payload, '$.id')) = :id", { id: String(payload.id) })
      .getCount();
    return count > 0;
  }
}
