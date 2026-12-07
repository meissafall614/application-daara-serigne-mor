import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { LocalizedText } from '../../common/types/localized-text.js';
import { Role } from '../../roles/entities/role.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import type { DeepLinkPayload } from '../enums/notification.enums.js';
import { NotificationAudience, NotificationType } from '../enums/notification.enums.js';

@Entity('notifications')
@Index(['createdAt'])
export class AppNotification {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ type: 'json' })
  title: LocalizedText;

  @Column({ type: 'json' })
  body: LocalizedText;

  @Column({ type: 'enum', enum: NotificationAudience, default: NotificationAudience.ALL })
  audience: NotificationAudience;

  @Column({ type: 'int', unsigned: true, nullable: true })
  targetRoleId: number | null;

  @ManyToOne(() => Role, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'target_role_id' })
  targetRole: Role | null;

  @Column({ type: 'int', unsigned: true, nullable: true })
  targetUserId: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'target_user_id' })
  targetUser: User | null;

  /** Lien profond : écran à ouvrir dans l'application. */
  @Column({ type: 'json', nullable: true })
  payload: DeepLinkPayload | null;

  /** Résultat de l'envoi push (renseignés une fois l'envoi terminé). */
  @Column({ type: 'int', unsigned: true, default: 0 })
  pushRecipients: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  pushFailures: number;

  @Column({ type: 'datetime', nullable: true })
  sentAt: Date | null;

  @Column({ name: 'created_by', type: 'int', unsigned: true, nullable: true })
  createdById: number | null;

  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy: User | null;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;
}
