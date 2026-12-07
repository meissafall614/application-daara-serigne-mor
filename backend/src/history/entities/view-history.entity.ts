import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ContentType } from '../../content/content-type.enum.js';
import type { User } from '../../users/entities/user.entity.js';

/** Une ligne par contenu consulté : la date est mise à jour à chaque nouvelle consultation. */
@Entity('view_history')
@Index(['userId', 'targetType', 'targetId'], { unique: true })
@Index(['userId', 'viewedAt'])
export class ViewHistory {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  userId: number;

  @ManyToOne('User', { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: [ContentType.BROCHURE, ContentType.VIDEO] })
  targetType: ContentType;

  @Column({ type: 'int', unsigned: true })
  targetId: number;

  @Column({ type: 'datetime' })
  viewedAt: Date;
}
