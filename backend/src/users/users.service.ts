import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleName } from '../roles/enums/role-name.enum.js';
import { RolesService } from '../roles/roles.service.js';
import { User } from './entities/user.entity.js';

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
}
