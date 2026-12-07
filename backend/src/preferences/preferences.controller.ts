import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { UpdatePreferencesDto } from './dto/update-preferences.dto.js';
import { PreferencesService } from './preferences.service.js';

@ApiTags('Preferences')
@ApiBearerAuth()
@SkipAudit()
@Controller('me/preferences')
export class PreferencesController {
  constructor(private readonly preferences: PreferencesService) {}

  @Get()
  @ApiOperation({ summary: 'Mes préférences (langue, notifications, rappel de prière)' })
  get(@CurrentUser() user: AuthUser) {
    return this.preferences.get(user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Modifier mes préférences' })
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdatePreferencesDto) {
    return this.preferences.update(user.id, dto);
  }
}
