import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Paginated } from '../common/dto/paginated.js';
import { ContentResolver, refKey } from '../content/content-resolver.service.js';
import { ContentType } from '../content/content-type.enum.js';
import { ListHistoryQueryDto } from './dto/history.dto.js';
import { ViewHistory } from './entities/view-history.entity.js';

const MAX_ENTRIES = 200;

@Injectable()
export class HistoryService {
  constructor(
    @InjectRepository(ViewHistory) private readonly repo: Repository<ViewHistory>,
    private readonly dataSource: DataSource,
    private readonly resolver: ContentResolver,
  ) {}

  async record(userId: number, type: ContentType, targetId: number): Promise<void> {
    if (!(await this.resolver.existsPublished(type, targetId))) {
      throw new NotFoundException('Contenu introuvable');
    }

    await this.repo.upsert({ userId, targetType: type, targetId, viewedAt: new Date() }, [
      'userId',
      'targetType',
      'targetId',
    ]);

    // Conserve les 200 consultations les plus récentes
    await this.dataSource.query(
      `DELETE FROM view_history WHERE user_id = ? AND id NOT IN (
         SELECT id FROM (
           SELECT id FROM view_history WHERE user_id = ? ORDER BY viewed_at DESC, id DESC LIMIT ${MAX_ENTRIES}
         ) AS recent
       )`,
      [userId, userId],
    );
  }

  async list(userId: number, query: ListHistoryQueryDto) {
    const [rows, total] = await this.repo.findAndCount({
      where: { userId, ...(query.type ? { targetType: query.type } : {}) },
      order: { viewedAt: 'DESC', id: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });

    const resolved = await this.resolver.resolve(
      rows.map((r) => ({ type: r.targetType, id: r.targetId })),
    );

    const items = rows.map((r) => {
      const item = resolved.get(refKey(r.targetType, r.targetId)) ?? null;
      return {
        type: r.targetType,
        targetId: r.targetId,
        viewedAt: r.viewedAt,
        available: item !== null,
        item,
      };
    });

    const page: Paginated<(typeof items)[number]> = {
      items,
      total,
      page: query.page,
      limit: query.limit,
    };
    return page;
  }

  async removeOne(userId: number, type: ContentType, targetId: number): Promise<void> {
    await this.repo.delete({ userId, targetType: type, targetId });
  }

  async clear(userId: number): Promise<void> {
    await this.repo.delete({ userId });
  }
}
