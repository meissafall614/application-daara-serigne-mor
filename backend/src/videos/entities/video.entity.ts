import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';
import { SoftDeletableEntity } from '../../common/entities/base.entity.js';
import { Language } from '../../common/enums/language.enum.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import { MediaFile } from '../../media/entities/media-file.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import { VideoSource } from '../enums/video-source.enum.js';

@Entity('videos')
@Index(['status', 'publishedAt'])
export class Video extends SoftDeletableEntity {
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', unsigned: true })
  categoryId: number;

  @ManyToOne(() => Category, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ type: 'enum', enum: Language, default: Language.FR })
  language: Language;

  @Column({ type: 'enum', enum: VideoSource })
  source: VideoSource;

  /** Renseigné si source = upload. */
  @Column({ type: 'int', unsigned: true, nullable: true })
  fileId: number | null;

  @ManyToOne(() => MediaFile, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'file_id' })
  file: MediaFile | null;

  /** Renseigné si source = external. */
  @Column({ type: 'varchar', length: 500, nullable: true })
  externalUrl: string | null;

  @Column({ type: 'int', unsigned: true, nullable: true })
  thumbnailId: number | null;

  @ManyToOne(() => MediaFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'thumbnail_id' })
  thumbnail: MediaFile | null;

  @Column({ type: 'int', unsigned: true, nullable: true })
  durationSeconds: number | null;

  @Column({ type: 'enum', enum: PublicationStatus, default: PublicationStatus.DRAFT })
  status: PublicationStatus;

  @Column({ type: 'datetime', nullable: true })
  publishedAt: Date | null;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;
}
