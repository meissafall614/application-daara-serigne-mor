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
import { StatusOnlyDto } from '../common/dto/change-status.dto.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { ListEventsQueryDto, ListEventsStaffQueryDto } from './dto/list-events-query.dto.js';
import { SetCancellationDto } from './dto/set-cancellation.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { EventsService } from './events.service.js';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  // ---------------- public (mobile)

  @Public()
  @Get()
  @ApiOperation({ summary: 'Événements publiés (?status=upcoming|ongoing|finished|cancelled, type, search)' })
  list(@Query() query: ListEventsQueryDto) {
    return this.events.listPublic(query);
  }

  // ---------------- personnel (déclaré avant :id)

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage')
  @ApiOperation({ summary: 'Back-office : tous les événements (status = publication, eventStatus = temporel)' })
  listStaff(@Query() query: ListEventsStaffQueryDto) {
    return this.events.listStaff(query);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage/:id')
  getStaff(@Param('id', ParseIntPipe) id: number) {
    return this.events.getStaff(id);
  }

  // ---------------- public (suite)

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Détail d'un événement publié" })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.events.getPublic(id);
  }

  // ---------------- écriture

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.EVENT_CREATE)
  @Post()
  @ApiOperation({ summary: 'Créer un événement (toujours en brouillon)' })
  create(@CurrentUser() actor: AuthUser, @Body() dto: CreateEventDto) {
    return this.events.create(actor, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.EVENT_UPDATE)
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEventDto,
  ) {
    return this.events.update(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.EVENT_UPDATE)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut de publication' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StatusOnlyDto,
  ) {
    return this.events.changeStatus(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.EVENT_PUBLISH)
  @Patch(':id/cancellation')
  @ApiOperation({ summary: 'Annuler ou rétablir un événement publié' })
  setCancellation(@Param('id', ParseIntPipe) id: number, @Body() dto: SetCancellationDto) {
    return this.events.setCancellation(id, dto.cancelled);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.EVENT_DELETE)
  @HttpCode(204)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.events.remove(id);
  }
}
