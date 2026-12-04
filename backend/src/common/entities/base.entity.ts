import {
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** id + created_at + updated_at */
export abstract class BaseEntity {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}

/** Idem + suppression logique (contenus) */
export abstract class SoftDeletableEntity extends BaseEntity {
  @DeleteDateColumn({ type: 'datetime', nullable: true })
  deletedAt: Date | null;
}
