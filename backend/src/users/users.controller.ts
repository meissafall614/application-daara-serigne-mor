import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { ChangeUserRoleDto } from './dto/change-user-role.dto.js';
import { ChangeUserStatusDto } from './dto/change-user-status.dto.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';
import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @RequirePermissions(PermissionCode.MEMBER_VIEW)
  @ApiOperation({ summary: 'Lister les comptes (pagination, filtre par rôle, recherche)' })
  list(@Query() query: ListUsersQueryDto) {
    return this.users.list(query);
  }

  @Post('staff')
  @RequirePermissions(PermissionCode.STAFF_MANAGE)
  @ApiOperation({ summary: 'Créer un compte éditeur ou administrateur' })
  createStaff(@CurrentUser() actor: AuthUser, @Body() dto: CreateStaffDto): Promise<UserResponseDto> {
    return this.users.createStaff(actor, dto);
  }

  @Patch(':id/role')
  @RequirePermissions(PermissionCode.STAFF_MANAGE)
  @ApiOperation({ summary: "Modifier le rôle d'un compte" })
  changeRole(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeUserRoleDto,
  ): Promise<UserResponseDto> {
    return this.users.changeRole(actor, id, dto.role);
  }

  @Patch(':id/status')
  @RequirePermissions(PermissionCode.MEMBER_MANAGE)
  @ApiOperation({ summary: 'Suspendre ou réactiver un compte' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeUserStatusDto,
  ): Promise<UserResponseDto> {
    return this.users.changeStatus(actor, id, dto.status);
  }
}
