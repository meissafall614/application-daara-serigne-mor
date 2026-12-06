import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { SoftDeletableEntity } from '../../common/entities/base.entity.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import type { LocalizedText } from '../../common/types/localized-text.js';
import type { User } from '../../users/entities/user.entity.js';

@Entity('announcements')
@Index(['status', 'isPinned', 'publishedAt'])
export class Announcement extends SoftDeletableEntity {
  @Column({ type: 'json' })
  title: LocalizedText;

  /** Texte brut ou Markdown, jamais de HTML. */
  @Column({ type: 'json' })
  body: LocalizedText;

  @Column({ type: 'boolean', default: false })
  isPinned: boolean;

  @Column({ type: 'enum', enum: PublicationStatus, default: PublicationStatus.DRAFT })
  status: PublicationStatus;

  @Column({ type: 'datetime', nullable: true })
  publishedAt: Date | null;

  /** Au-delà de cette date, l'annonce n'est plus visible dans l'application. */
  @Column({ type: 'datetime', nullable: true })
  expiresAt: Date | null;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;
}
