import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Language } from '../../common/enums/language.enum.js';
import type { User } from '../../users/entities/user.entity.js';
import { DevicePlatform } from '../enums/notification.enums.js';

@Entity('device_tokens')
export class DeviceToken {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  /** Null : visiteur sans compte (il reçoit les notifications publiques). */
  @Column({ type: 'int', unsigned: true, nullable: true })
  userId: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255 })
  expoPushToken: string;

  @Column({ type: 'enum', enum: DevicePlatform })
  platform: DevicePlatform;

  @Column({ type: 'enum', enum: [Language.FR, Language.AR], default: Language.FR })
  language: Language;

  @Column({ type: 'datetime' })
  lastSeenAt: Date;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;
}
