import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import type { User } from '../../users/entities/user.entity.js';
import { AppNotification } from './app-notification.entity.js';

@Entity('notification_reads')
export class NotificationRead {
  @PrimaryColumn({ type: 'int', unsigned: true })
  notificationId: number;

  @PrimaryColumn({ type: 'int', unsigned: true })
  userId: number;

  @ManyToOne(() => AppNotification, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'notification_id' })
  notification: AppNotification;

  @ManyToOne('User', { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'datetime' })
  readAt: Date;
}
