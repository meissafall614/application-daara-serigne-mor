import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { RoleName } from './enums/role-name.enum.js';

@Injectable()
export class RolesService {
  constructor(@InjectRepository(Role) private readonly repo: Repository<Role>) {}

  async getByNameOrFail(name: RoleName): Promise<Role> {
    const role = await this.repo.findOneBy({ name });
    if (!role) {
      throw new InternalServerErrorException(
        `Rôle « ${name} » introuvable : lancez « npm run seed ».`,
      );
    }
    return role;
  }
}
