import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { PrayerName } from '../enums/prayer-name.enum.js';
import type { PrayerSchedule } from './prayer-schedule.entity.js';

@Entity('prayer_times')
@Index(['scheduleId', 'prayer'], { unique: true })
export class PrayerTime {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  scheduleId: number;

  // Cible par nom : évite la dépendance circulaire entre les deux entités.
  @ManyToOne('PrayerSchedule', (schedule: PrayerSchedule) => schedule.times, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'schedule_id' })
  schedule: PrayerSchedule;

  @Column({ type: 'enum', enum: PrayerName })
  prayer: PrayerName;

  /** HH:mm:ss en base ; exposé en HH:mm par l'API. */
  @Column({ type: 'time' })
  time: string;
}
