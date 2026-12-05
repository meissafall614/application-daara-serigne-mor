import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from './decorators/require-permissions.decorator.js';
import { PermissionCode } from './permission-code.enum.js';
import { PermissionsService } from './permissions.service.js';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissions: PermissionsService) {}

  @Get()
  @RequirePermissions(PermissionCode.ROLE_MANAGE)
  @ApiOperation({ summary: 'Lister toutes les permissions disponibles' })
  findAll() {
    return this.permissions.findAll();
  }
}
