import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity.js';
import { MediaFile } from '../../media/entities/media-file.entity.js';
import { Role } from '../../roles/entities/role.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  fullName: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 190 })
  email: string;

  /** Jamais chargé par défaut : il faut le demander explicitement (login). */
  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @ManyToOne(() => Role, { eager: true, nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Column({ type: 'int', unsigned: true, nullable: true })
  avatarId: number | null;

  @ManyToOne(() => MediaFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'avatar_id' })
  avatar: MediaFile | null;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @Column({ type: 'datetime', nullable: true })
  emailVerifiedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  lastLoginAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  deletionRequestedAt: Date | null;
}
