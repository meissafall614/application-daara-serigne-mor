import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { slugify } from '../common/utils/slugify.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Category } from './entities/category.entity.js';
import { CategoryType } from './enums/category-type.enum.js';

const mysqlCode = (error: unknown): string | undefined =>
  error instanceof QueryFailedError ? (error.driverError as { code?: string })?.code : undefined;

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly repo: Repository<Category>) {}

  listPublic(type?: CategoryType): Promise<Category[]> {
    return this.repo.find({
      where: { isActive: true, ...(type ? { type } : {}) },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
  }

  listAll(type?: CategoryType): Promise<Category[]> {
    return this.repo.find({
      where: type ? { type } : {},
      order: { type: 'ASC', sortOrder: 'ASC', id: 'ASC' },
    });
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const slug = dto.slug ?? slugify(dto.name.fr);
    if (!slug) throw new BadRequestException('Impossible de générer un slug à partir du nom');

    try {
      return await this.repo.save(
        this.repo.create({
          type: dto.type,
          slug,
          name: dto.name,
          sortOrder: dto.sortOrder ?? 0,
          isActive: dto.isActive ?? true,
        }),
      );
    } catch (error) {
      if (mysqlCode(error) === 'ER_DUP_ENTRY') {
        throw new ConflictException('Une catégorie avec ce slug existe déjà pour ce type');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.getOrFail(id);
    if (dto.name !== undefined && dto.name !== null) category.name = dto.name;
    if (dto.slug !== undefined && dto.slug !== null) category.slug = dto.slug;
    if (dto.sortOrder !== undefined && dto.sortOrder !== null) category.sortOrder = dto.sortOrder;
    if (dto.isActive !== undefined && dto.isActive !== null) category.isActive = dto.isActive;

    try {
      return await this.repo.save(category);
    } catch (error) {
      if (mysqlCode(error) === 'ER_DUP_ENTRY') {
        throw new ConflictException('Une catégorie avec ce slug existe déjà pour ce type');
      }
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    const category = await this.getOrFail(id);
    try {
      await this.repo.remove(category);
    } catch (error) {
      if (mysqlCode(error) === 'ER_ROW_IS_REFERENCED_2') {
        throw new ConflictException(
          'Cette catégorie contient des contenus : désactivez-la plutôt que de la supprimer',
        );
      }
      throw error;
    }
  }

  /** Vérifie qu'une catégorie existe, est active et correspond au type attendu. */
  async assertUsable(id: number, type: CategoryType): Promise<Category> {
    const category = await this.repo.findOneBy({ id });
    if (!category || category.type !== type || !category.isActive) {
      throw new BadRequestException('Catégorie invalide ou inactive');
    }
    return category;
  }

  private async getOrFail(id: number): Promise<Category> {
    const category = await this.repo.findOneBy({ id });
    if (!category) throw new NotFoundException('Catégorie introuvable');
    return category;
  }
}
