import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { Paginated } from '../common/dto/paginated.js';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto.js';
import { AuditLog } from './entities/audit-log.entity.js';

export interface AuditEntry {
  userId: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  metadata?: Record<string, unknown> | null;
  ip?: string | null;
}

const toResponse = (l: AuditLog) => ({
  id: l.id,
  action: l.action,
  entityType: l.entityType,
  entityId: l.entityId,
  metadata: l.metadata,
  ipAddress: l.ipAddress,
  createdAt: l.createdAt,
  actor: l.user ? { id: l.user.id, fullName: l.user.fullName, email: l.user.email } : null,
});

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(@InjectRepository(AuditLog) private readonly repo: Repository<AuditLog>) {}

  /** Une erreur d'écriture du journal ne doit jamais faire échouer l'action de l'utilisateur. */
  async record(entry: AuditEntry): Promise<void> {
    try {
      await this.repo.insert({
        userId: entry.userId,
        action: entry.action.slice(0, 80),
        entityType: entry.entityType.slice(0, 60),
        entityId: entry.entityId ?? null,
        metadata: (entry.metadata ?? null) as QueryDeepPartialEntity<AuditLog>['metadata'],
        ipAddress: entry.ip?.slice(0, 45) ?? null,
      });
    } catch (error) {
      this.logger.error(`Écriture du journal en échec (${entry.action})`, error as Error);
    }
  }

  async list(query: ListAuditLogsQueryDto): Promise<Paginated<ReturnType<typeof toResponse>>> {
    const qb = this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.user', 'u')
      .orderBy('l.createdAt', 'DESC')
      .addOrderBy('l.id', 'DESC')
      .skip(query.skip)
      .take(query.limit);

    if (query.userId) qb.andWhere('l.userId = :userId', { userId: query.userId });
    if (query.entityType) qb.andWhere('l.entityType = :entityType', { entityType: query.entityType });
    if (query.entityId) qb.andWhere('l.entityId = :entityId', { entityId: query.entityId });
    if (query.action) {
      const prefix = query.action.replace(/[%_\\]/g, '\\$&');
      qb.andWhere('l.action LIKE :action', { action: `${prefix}%` });
    }
    if (query.from) qb.andWhere('l.createdAt >= :from', { from: new Date(query.from) });
    if (query.to) qb.andWhere('l.createdAt <= :to', { to: new Date(query.to) });

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toResponse), total, page: query.page, limit: query.limit };
  }
}
