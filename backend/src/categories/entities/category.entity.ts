import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { CategoryType } from '../enums/category-type.enum.js';

@Entity('categories')
@Index(['type', 'slug'], { unique: true })
export class Category {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ type: 'enum', enum: CategoryType })
  type: CategoryType;

  @Column({ type: 'varchar', length: 100 })
  slug: string;

  /** Nom multilingue : {"fr": "...", "ar": "..."} (le wolof s'ajoutera avec la clé "wo"). */
  @Column({ type: 'json' })
  name: { fr: string; ar?: string };

  @Column({ type: 'smallint', default: 0 })
  sortOrder: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
