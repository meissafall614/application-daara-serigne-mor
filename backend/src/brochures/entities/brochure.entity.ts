import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';
import { SoftDeletableEntity } from '../../common/entities/base.entity.js';
import { Language } from '../../common/enums/language.enum.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import { MediaFile } from '../../media/entities/media-file.entity.js';
import type { User } from '../../users/entities/user.entity.js';

@Entity('brochures')
@Index(['status', 'publishedAt'])
export class Brochure extends SoftDeletableEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', unsigned: true })
  categoryId: number;

  @ManyToOne(() => Category, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ type: 'enum', enum: [Language.FR, Language.AR], default: Language.FR })
  language: Language;

  @Column({ type: 'int', unsigned: true })
  fileId: number;

  @ManyToOne(() => MediaFile, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'file_id' })
  file: MediaFile;

  @Column({ type: 'int', unsigned: true, nullable: true })
  coverId: number | null;

  @ManyToOne(() => MediaFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'cover_id' })
  cover: MediaFile | null;

  @Column({ type: 'smallint', unsigned: true, nullable: true })
  pageCount: number | null;

  @Column({ type: 'enum', enum: PublicationStatus, default: PublicationStatus.DRAFT })
  status: PublicationStatus;

  @Column({ type: 'datetime', nullable: true })
  publishedAt: Date | null;

  @Column({ type: 'int', unsigned: true, default: 0 })
  downloadCount: number;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;
}
