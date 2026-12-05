import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { User } from '../../users/entities/user.entity.js';
import { MediaKind, MediaVisibility } from '../enums/media.enums.js';

@Entity('media_files')
export class MediaFile {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255 })
  storageKey: string;

  @Column({ type: 'varchar', length: 255 })
  originalName: string;

  @Column({ type: 'varchar', length: 100 })
  mimeType: string;

  @Column({
    type: 'bigint',
    unsigned: true,
    transformer: { to: (v: number) => v, from: (v: string | number) => Number(v) },
  })
  sizeBytes: number;

  @Column({ type: 'enum', enum: MediaKind })
  kind: MediaKind;

  @Column({ type: 'enum', enum: MediaVisibility, default: MediaVisibility.PRIVATE })
  visibility: MediaVisibility;

  @Column({ name: 'uploaded_by', type: 'int', unsigned: true, nullable: true })
  uploadedById: number | null;

  // Cible par nom : évite une dépendance circulaire avec l'entité User.
  @ManyToOne('User', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploaded_by' })
  uploadedBy: User | null;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;
}
