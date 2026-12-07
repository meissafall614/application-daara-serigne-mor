import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { OptionalAuth, Public } from '../auth/decorators/public.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { DevicesService } from './devices.service.js';
import { RegisterDeviceDto, UnregisterDeviceDto } from './dto/device.dto.js';

@ApiTags('Devices')
@SkipAudit()
@Throttle({ default: { limit: 20, ttl: 60_000 } })
@Controller('devices')
export class DevicesController {
  constructor(private readonly devices: DevicesService) {}

  @OptionalAuth()
  @HttpCode(204)
  @Post()
  @ApiOperation({
    summary: 'Enregistrer l’appareil pour les notifications push (jeton Bearer facultatif)',
  })
  async register(
    @CurrentUser() user: AuthUser | undefined,
    @Body() dto: RegisterDeviceDto,
  ): Promise<void> {
    await this.devices.register(user?.id ?? null, dto);
  }

  @Public()
  @HttpCode(204)
  @Post('unregister')
  @ApiOperation({ summary: 'Désenregistrer l’appareil (désinstallation, refus des notifications)' })
  async unregister(@Body() dto: UnregisterDeviceDto): Promise<void> {
    await this.devices.unregister(dto.expoPushToken);
  }
}
