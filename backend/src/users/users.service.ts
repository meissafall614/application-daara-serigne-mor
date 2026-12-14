import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Not, Repository } from 'typeorm';
import type { AuthUser } from '../auth/types/auth.types.js';
import { RoleName } from '../roles/enums/role-name.enum.js';
import { canManageRole, isAdmin } from '../roles/policies/role-hierarchy.js';
import { RolesService } from '../roles/roles.service.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { toUserResponse, UserResponseDto } from './dto/user-response.dto.js';
import { User } from './entities/user.entity.js';
import { UserStatus } from './enums/user-status.enum.js';

type CreateUserInput = {
  fullName: string;
  email: string;
  passwordHash: string;
  roleName?: RoleName;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
    private readonly roles: RolesService,
  ) {}

  // ------------------------------------------------------------ lecture

  findById(id: number): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email } });
  }

  /** Charge aussi le hash du mot de passe (exclu par défaut). */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.email = :email', { email })
      .getOne();
  }

  async list(query: ListUsersQueryDto) {
    const qb = this.repo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .orderBy('user.createdAt', 'DESC')
      .skip(query.skip)
      .take(query.limit);

    if (query.role) qb.andWhere('role.name = :role', { role: query.role });
    if (query.search) {
      qb.andWhere('(user.fullName LIKE :s OR user.email LIKE :s)', { s: `%${query.search}%` });
    }

    const [items, total] = await qb.getManyAndCount();
    return { items: items.map(toUserResponse), total, page: query.page, limit: query.limit };
  }

  // ------------------------------------------------------------ écriture

  async create(input: CreateUserInput): Promise<User> {
    const role = await this.roles.getByNameOrFail(input.roleName ?? RoleName.MEMBER);
    const user = this.repo.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash: input.passwordHash,
      role,
    });
    return this.repo.save(user);
  }

  async markLogin(id: number): Promise<void> {
    await this.repo.update({ id }, { lastLoginAt: new Date() });
  }

  /** Charge aussi le hash du mot de passe (exclu par défaut). */
  findByIdWithPassword(id: number): Promise<User | null> {
    return this.repo
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id = :id', { id })
      .getOne();
  }

  async updateFullName(id: number, fullName: string): Promise<void> {
    await this.repo.update({ id }, { fullName });
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.repo.update({ id }, { passwordHash });
  }

  /** Les clés étrangères en CASCADE effacent favoris, historique, préférences, appareils et jetons. */
  async deleteById(id: number): Promise<void> {
    await this.repo.delete({ id });
  }

  async createStaff(actor: AuthUser, dto: CreateStaffDto): Promise<UserResponseDto> {
    this.assertCanAssign(actor.role, dto.role);

    if (await this.findByEmail(dto.email)) {
      throw new ConflictException('Un compte existe déjà avec cette adresse e-mail');
    }

    const user = await this.create({
      fullName: dto.fullName,
      email: dto.email,
      passwordHash: await argon2.hash(dto.password),
      roleName: dto.role,
    });
    return toUserResponse(user);
  }

  async changeRole(actor: AuthUser, targetId: number, newRole: RoleName): Promise<UserResponseDto> {
    const target = await this.getOrFail(targetId);

    if (target.id === actor.id) {
      throw new ForbiddenException('Vous ne pouvez pas modifier votre propre rôle');
    }
    this.assertCanManage(actor.role, target.role.name);
    this.assertCanAssign(actor.role, newRole);

    if (target.role.name === newRole) return toUserResponse(target);

    if (newRole !== RoleName.ADMIN) await this.assertNotLastActiveAdmin(target);

    const role = await this.roles.getByNameOrFail(newRole);
    await this.repo.update({ id: target.id }, { role });
    return toUserResponse(await this.getOrFail(target.id));
  }

  async changeStatus(
    actor: AuthUser,
    targetId: number,
    status: UserStatus.ACTIVE | UserStatus.SUSPENDED,
  ): Promise<UserResponseDto> {
    const target = await this.getOrFail(targetId);

    if (target.id === actor.id) {
      throw new ForbiddenException('Vous ne pouvez pas modifier le statut de votre propre compte');
    }
    this.assertCanManage(actor.role, target.role.name);

    if (status === UserStatus.SUSPENDED) await this.assertNotLastActiveAdmin(target);

    // JwtStrategy relit le statut à chaque requête : la suspension coupe l'accès immédiatement,
    // et AuthService.refresh refuse les comptes suspendus.
    await this.repo.update({ id: target.id }, { status });
    return toUserResponse(await this.getOrFail(target.id));
  }

  // ------------------------------------------------------------ règles

  private async getOrFail(id: number): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user;
  }

  /** Qui peut intervenir sur ce compte ? Un éditeur ne peut jamais toucher à un administrateur. */
  private assertCanManage(actorRole: RoleName, targetRole: RoleName): void {
    if (targetRole === RoleName.ADMIN && !isAdmin(actorRole)) {
      throw new ForbiddenException('Seul un administrateur peut modifier un compte administrateur');
    }
    if (!canManageRole(actorRole, targetRole)) {
      throw new ForbiddenException("Vous n'avez pas le droit de modifier un compte de ce niveau");
    }
  }

  /** Quel rôle peut-on attribuer ? Seul un administrateur peut créer ou nommer un administrateur. */
  private assertCanAssign(actorRole: RoleName, newRole: RoleName): void {
    if (newRole === RoleName.ADMIN && !isAdmin(actorRole)) {
      throw new ForbiddenException('Seul un administrateur peut attribuer le rôle administrateur');
    }
    if (!canManageRole(actorRole, newRole)) {
      throw new ForbiddenException('Vous ne pouvez pas attribuer un rôle supérieur ou égal au vôtre');
    }
  }

  /** Empêche de retirer ou suspendre le dernier administrateur actif. */
  private async assertNotLastActiveAdmin(target: User): Promise<void> {
    if (target.role.name !== RoleName.ADMIN || target.status !== UserStatus.ACTIVE) return;

    const otherAdmins = await this.repo.count({
      where: { role: { name: RoleName.ADMIN }, status: UserStatus.ACTIVE, id: Not(target.id) },
    });
    if (otherAdmins === 0) {
      throw new ForbiddenException('Impossible : ce compte est le dernier administrateur actif');
    }
  }
}
