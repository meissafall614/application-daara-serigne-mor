import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paginated } from '../common/dto/paginated.js';
import { ContentResolver, refKey } from '../content/content-resolver.service.js';
import { ContentType } from '../content/content-type.enum.js';
import { ListFavoritesQueryDto } from './dto/favorites.dto.js';
import { Favorite } from './entities/favorite.entity.js';

const MAX_FAVORITES = 1000;

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite) private readonly repo: Repository<Favorite>,
    private readonly resolver: ContentResolver,
  ) {}

  async list(userId: number, query: ListFavoritesQueryDto) {
    const [rows, total] = await this.repo.findAndCount({
      where: { userId, ...(query.type ? { targetType: query.type } : {}) },
      order: { createdAt: 'DESC', id: 'DESC' },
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
        addedAt: r.createdAt,
        available: item !== null, // false si le contenu a été dépublié depuis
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

  /** Identifiants favoris par type, pour afficher les cœurs dans les listes. */
  async ids(userId: number): Promise<Record<ContentType, number[]>> {
    const rows = await this.repo.find({
      where: { userId },
      select: { targetType: true, targetId: true },
    });
    const result: Record<ContentType, number[]> = {
      [ContentType.BROCHURE]: [],
      [ContentType.VIDEO]: [],
      [ContentType.EVENT]: [],
    };
    rows.forEach((r) => result[r.targetType].push(r.targetId));
    return result;
  }

  /** Idempotent : ajouter deux fois le même favori ne produit pas d'erreur. */
  async add(userId: number, type: ContentType, targetId: number) {
    if (!(await this.resolver.existsPublished(type, targetId))) {
      throw new NotFoundException('Contenu introuvable');
    }
    if ((await this.repo.countBy({ userId })) >= MAX_FAVORITES) {
      throw new BadRequestException(`Limite de ${MAX_FAVORITES} favoris atteinte`);
    }

    await this.repo
      .createQueryBuilder()
      .insert()
      .values({ userId, targetType: type, targetId })
      .orIgnore()
      .execute();

    return { type, targetId, favorited: true };
  }

  /** Idempotent : retirer un favori absent ne produit pas d'erreur. */
  async remove(userId: number, type: ContentType, targetId: number): Promise<void> {
    await this.repo.delete({ userId, targetType: type, targetId });
  }
}
