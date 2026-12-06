import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { SoftDeletableEntity } from '../../common/entities/base.entity.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import type { LocalizedText } from '../../common/types/localized-text.js';
import { MediaFile } from '../../media/entities/media-file.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import { EventStatus, EventType } from '../enums/event.enums.js';

const decimal = {
  to: (value: number | null) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};

@Entity('events')
@Index(['status', 'startsAt'])
@Index(['eventStatus', 'startsAt'])
export class CalendarEvent extends SoftDeletableEntity {
  @Column({ type: 'enum', enum: EventType })
  type: EventType;

  @Column({ type: 'json' })
  title: LocalizedText;

  @Column({ type: 'json', nullable: true })
  description: LocalizedText | null;

  @Column({ type: 'int', unsigned: true, nullable: true })
  posterId: number | null;

  @ManyToOne(() => MediaFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'poster_id' })
  poster: MediaFile | null;

  /** Stocké en UTC. */
  @Column({ type: 'datetime' })
  startsAt: Date;

  @Column({ type: 'datetime', nullable: true })
  endsAt: Date | null;

  @Column({ type: 'varchar', length: 190 })
  locationName: string;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true, transformer: decimal })
  latitude: number | null;

  @Column({ type: 'decimal', precision: 9, scale: 6, nullable: true, transformer: decimal })
  longitude: number | null;

  /** Statut temporel, mis à jour par la tâche planifiée (annulation manuelle). */
  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.UPCOMING })
  eventStatus: EventStatus;

  /** Statut de publication (workflow). */
  @Column({ type: 'enum', enum: PublicationStatus, default: PublicationStatus.DRAFT })
  status: PublicationStatus;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;
}
