import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { ChangeScheduleStatusDto } from './dto/change-schedule-status.dto.js';
import { CreatePrayerScheduleDto } from './dto/create-prayer-schedule.dto.js';
import { ListSchedulesQueryDto, ListSchedulesStaffQueryDto } from './dto/list-schedules-query.dto.js';
import { UpdatePrayerScheduleDto } from './dto/update-prayer-schedule.dto.js';
import { PrayerSchedulesService } from './prayer-schedules.service.js';

@ApiTags('Prayer schedules')
@Controller('prayer-schedules')
export class PrayerSchedulesController {
  constructor(private readonly schedules: PrayerSchedulesService) {}

  // ---------------- public (mobile)

  @Public()
  @Get('current')
  @ApiOperation({ summary: 'Calendrier en vigueur aujourd’hui (404 s’il n’y en a pas)' })
  current() {
    return this.schedules.getCurrent();
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Historique des calendriers publiés (?scope=all|past|upcoming)' })
  list(@Query() query: ListSchedulesQueryDto) {
    return this.schedules.listPublic(query);
  }

  // ---------------- personnel (déclaré avant :id)

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage')
  @ApiOperation({ summary: 'Back-office : tous les calendriers, filtre par statut' })
  listStaff(@Query() query: ListSchedulesStaffQueryDto) {
    return this.schedules.listStaff(query);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage/:id')
  getStaff(@Param('id', ParseIntPipe) id: number) {
    return this.schedules.getStaff(id);
  }

  // ---------------- public (suite)

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Détail d'un calendrier publié" })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.schedules.getPublic(id);
  }

  // ---------------- écriture

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.PRAYER_SCHEDULE_CREATE)
  @Post()
  @ApiOperation({ summary: 'Créer un calendrier (toujours en brouillon)' })
  create(@CurrentUser() actor: AuthUser, @Body() dto: CreatePrayerScheduleDto) {
    return this.schedules.create(actor, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.PRAYER_SCHEDULE_UPDATE)
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePrayerScheduleDto,
  ) {
    return this.schedules.update(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.PRAYER_SCHEDULE_UPDATE)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut (la permission exigée dépend de la transition)' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeScheduleStatusDto,
  ) {
    return this.schedules.changeStatus(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.PRAYER_SCHEDULE_DELETE)
  @HttpCode(204)
  @Delete(':id')
  @ApiOperation({ summary: 'Suppression logique (interdite si le calendrier est publié)' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.schedules.remove(id);
  }
}
