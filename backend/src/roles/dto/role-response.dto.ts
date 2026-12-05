import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../entities/role.entity.js';

export class RoleResponseDto {
  @ApiProperty() id: number;
  @ApiProperty({ example: 'editor' }) name: string;
  @ApiProperty({ nullable: true }) description: string | null;
  @ApiProperty({ type: [String], example: ['brochure:create'] }) permissions: string[];
}

export function toRoleResponse(role: Role): RoleResponseDto {
  return {
    id: role.id,
    name: role.name,
    description: role.description,
    permissions: (role.permissions ?? []).map((p) => p.code).sort(),
  };
}
