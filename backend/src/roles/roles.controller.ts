import { Body, Controller, Get, Param, ParseIntPipe, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { RoleResponseDto } from './dto/role-response.dto.js';
import { UpdateRolePermissionsDto } from './dto/update-role-permissions.dto.js';
import { RolesService } from './roles.service.js';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Get()
  @RequirePermissions(PermissionCode.ROLE_MANAGE)
  @ApiOperation({ summary: 'Lister les rôles et leurs permissions' })
  findAll(): Promise<RoleResponseDto[]> {
    return this.roles.findAll();
  }

  @Put(':id/permissions')
  @RequirePermissions(PermissionCode.ROLE_MANAGE)
  @ApiOperation({ summary: "Remplacer les permissions d'un rôle" })
  updatePermissions(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRolePermissionsDto,
  ): Promise<RoleResponseDto> {
    return this.roles.updatePermissions(actor, id, dto.permissions);
  }
}
