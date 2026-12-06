import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { SoftDeletableEntity } from '../../common/entities/base.entity.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import type { LocalizedText } from '../../common/types/localized-text.js';
import { MediaFile } from '../../media/entities/media-file.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import { BiographySectionType } from '../enums/biography-section-type.enum.js';

@Entity('biography_sections')
@Index(['status', 'sortOrder'])
export class BiographySection extends SoftDeletableEntity {
  @Column({ type: 'enum', enum: BiographySectionType })
  sectionType: BiographySectionType;

  @Column({ type: 'json' })
  title: LocalizedText;

  /** Texte brut ou Markdown, jamais de HTML. */
  @Column({ type: 'json' })
  body: LocalizedText;

  @Column({ type: 'int', unsigned: true, nullable: true })
  imageId: number | null;

  @ManyToOne(() => MediaFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'image_id' })
  image: MediaFile | null;

  /** Année, pour la chronologie. */
  @Column({ type: 'smallint', nullable: true })
  year: number | null;

  @Column({ type: 'smallint', default: 0 })
  sortOrder: number;

  @Column({ type: 'enum', enum: PublicationStatus, default: PublicationStatus.DRAFT })
  status: PublicationStatus;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;
}
