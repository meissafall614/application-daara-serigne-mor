import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ContentType } from '../../content/content-type.enum.js';
import type { User } from '../../users/entities/user.entity.js';

@Entity('favorites')
@Index(['userId', 'targetType', 'targetId'], { unique: true })
export class Favorite {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ type: 'int', unsigned: true })
  userId: number;

  @ManyToOne('User', { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  /** Cible polymorphe : son existence est vérifiée dans le service, sans clé étrangère. */
  @Column({ type: 'enum', enum: ContentType })
  targetType: ContentType;

  @Column({ type: 'int', unsigned: true })
  targetId: number;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;
}
