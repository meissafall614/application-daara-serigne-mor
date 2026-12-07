import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Language } from '../../common/enums/language.enum.js';
import type { User } from '../../users/entities/user.entity.js';

@Entity('user_preferences')
export class UserPreferences {
  @PrimaryColumn({ type: 'int', unsigned: true })
  userId: number;

  @OneToOne('User', { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: [Language.FR, Language.AR], default: Language.FR })
  language: Language;

  @Column({ type: 'boolean', default: true })
  notifyPrayers: boolean;

  /** Délai du rappel avant chaque prière, programmé localement par l'application (0 = aucun rappel). */
  @Column({ type: 'smallint', unsigned: true, default: 10 })
  prayerReminderMinutes: number;

  @Column({ type: 'boolean', default: true })
  notifyBrochures: boolean;

  @Column({ type: 'boolean', default: true })
  notifyVideos: boolean;

  @Column({ type: 'boolean', default: true })
  notifyEvents: boolean;

  @Column({ type: 'boolean', default: true })
  notifyAnnouncements: boolean;
}
