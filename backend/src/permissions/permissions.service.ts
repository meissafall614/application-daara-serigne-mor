import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Role } from '../roles/entities/role.entity.js';
import { RoleName } from '../roles/enums/role-name.enum.js';
import { Permission } from './entities/permission.entity.js';

@Injectable()
export class PermissionsService {
  /** Cache mémoire par rôle, invalidé à chaque modification des permissions d'un rôle. */
  private readonly cache = new Map<RoleName, Set<string>>();

  constructor(
    @InjectRepository(Permission) private readonly permissions: Repository<Permission>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
  ) {}

  findAll(): Promise<Permission[]> {
    return this.permissions.find({ order: { code: 'ASC' } });
  }

  findByCodes(codes: string[]): Promise<Permission[]> {
    return codes.length ? this.permissions.findBy({ code: In(codes) }) : Promise.resolve([]);
  }

  async getCodesForRole(role: RoleName): Promise<Set<string>> {
    const cached = this.cache.get(role);
    if (cached) return cached;

    const entity = await this.roles.findOne({
      where: { name: role },
      relations: { permissions: true },
    });
    const codes = new Set((entity?.permissions ?? []).map((p) => p.code));
    this.cache.set(role, codes);
    return codes;
  }

  invalidate(role?: RoleName): void {
    if (role) this.cache.delete(role);
    else this.cache.clear();
  }
}
