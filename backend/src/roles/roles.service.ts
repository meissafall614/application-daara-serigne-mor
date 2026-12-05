import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthUser } from '../auth/types/auth.types.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { RoleResponseDto, toRoleResponse } from './dto/role-response.dto.js';
import { Role } from './entities/role.entity.js';
import { RoleName } from './enums/role-name.enum.js';
import { canManageRole, isAdmin } from './policies/role-hierarchy.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly repo: Repository<Role>,
    private readonly permissions: PermissionsService,
  ) {}

  async getByNameOrFail(name: RoleName): Promise<Role> {
    const role = await this.repo.findOneBy({ name });
    if (!role) {
      throw new InternalServerErrorException(
        `Rôle « ${name} » introuvable : lancez « npm run seed ».`,
      );
    }
    return role;
  }

  async findAll(): Promise<RoleResponseDto[]> {
    const roles = await this.repo.find({
      relations: { permissions: true },
      order: { id: 'ASC' },
    });
    return roles.map(toRoleResponse);
  }

  async updatePermissions(
    actor: AuthUser,
    roleId: number,
    codes: PermissionCode[],
  ): Promise<RoleResponseDto> {
    const role = await this.repo.findOne({
      where: { id: roleId },
      relations: { permissions: true },
    });
    if (!role) throw new NotFoundException('Rôle introuvable');

    // Règle 1 : les permissions de l'administrateur ne sont modifiables par personne
    // (il possède toujours toutes les permissions, ce qui évite aussi tout verrouillage).
    if (role.name === RoleName.ADMIN) {
      throw new ForbiddenException(
        'Le rôle administrateur possède toujours toutes les permissions et ne peut pas être modifié',
      );
    }

    // Règle 2 : hiérarchie. Un non-administrateur ne modifie que des rôles inférieurs au sien.
    if (!canManageRole(actor.role, role.name)) {
      throw new ForbiddenException('Vous ne pouvez pas modifier les permissions de ce rôle');
    }

    // Règle 3 : pas d'escalade. On ne peut accorder que des permissions qu'on détient soi-même.
    if (!isAdmin(actor.role)) {
      const held = await this.permissions.getCodesForRole(actor.role);
      const notHeld = codes.filter((code) => !held.has(code));
      if (notHeld.length) {
        throw new ForbiddenException(
          `Vous ne pouvez pas accorder des permissions que vous ne détenez pas : ${notHeld.join(', ')}`,
        );
      }
    }

    role.permissions = await this.permissions.findByCodes(codes);
    await this.repo.save(role);
    this.permissions.invalidate(role.name);

    return toRoleResponse(role);
  }
}
