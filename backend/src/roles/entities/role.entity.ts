import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { RoleName } from '../enums/role-name.enum.js';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 30 })
  name: RoleName;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;
}
