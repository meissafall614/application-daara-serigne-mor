import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique, IsArray, IsEnum } from 'class-validator';
import { PermissionCode } from '../../permissions/permission-code.enum.js';

export class UpdateRolePermissionsDto {
  @ApiProperty({ enum: PermissionCode, isArray: true })
  @IsArray()
  @ArrayUnique()
  @IsEnum(PermissionCode, { each: true })
  permissions: PermissionCode[];
}
