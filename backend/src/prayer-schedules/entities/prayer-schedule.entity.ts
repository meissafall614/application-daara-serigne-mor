import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { SoftDeletableEntity } from '../../common/entities/base.entity.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import type { User } from '../../users/entities/user.entity.js';
import { PrayerTime } from './prayer-time.entity.js';

@Entity('prayer_schedules')
@Index(['status', 'startDate', 'endDate'])
export class PrayerSchedule extends SoftDeletableEntity {
  @Column({ type: 'varchar', length: 150 })
  title: string;

  /** AAAA-MM-JJ (les colonnes DATE sont lues et écrites comme des chaînes). */
  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;

  @Column({ type: 'enum', enum: PublicationStatus, default: PublicationStatus.DRAFT })
  status: PublicationStatus;

  @Column({ type: 'datetime', nullable: true })
  publishedAt: Date | null;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;

  @OneToMany(() => PrayerTime, (time) => time.schedule, { cascade: ['insert'] })
  times: PrayerTime[];
}
