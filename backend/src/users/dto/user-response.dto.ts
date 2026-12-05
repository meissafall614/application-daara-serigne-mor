import { ApiProperty } from '@nestjs/swagger';
import { User } from '../entities/user.entity.js';

export class UserResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() fullName: string;
  @ApiProperty() email: string;
  @ApiProperty({ example: 'member' }) role: string;
  @ApiProperty({ example: 'active' }) status: string;
  @ApiProperty() createdAt: Date;
}

export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role.name,
    status: user.status,
    createdAt: user.createdAt,
  };
}
