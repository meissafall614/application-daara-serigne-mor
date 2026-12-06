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
import { ChangeStatusDto } from '../common/dto/change-status.dto.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { AnnouncementsService } from './announcements.service.js';
import { CreateAnnouncementDto } from './dto/create-announcement.dto.js';
import { ListAnnouncementsStaffQueryDto } from './dto/list-announcements-query.dto.js';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto.js';

@ApiTags('Announcements')
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcements: AnnouncementsService) {}

  // ---------------- public (mobile)

  @Public()
  @Get()
  @ApiOperation({ summary: 'Annonces publiées et non expirées, épinglées en premier' })
  list(@Query() query: PaginationQueryDto) {
    return this.announcements.listPublic(query);
  }

  // ---------------- personnel (déclaré avant :id)

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage')
  @ApiOperation({ summary: 'Back-office : toutes les annonces, filtre par statut' })
  listStaff(@Query() query: ListAnnouncementsStaffQueryDto) {
    return this.announcements.listStaff(query);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage/:id')
  getStaff(@Param('id', ParseIntPipe) id: number) {
    return this.announcements.getStaff(id);
  }

  // ---------------- public (suite)

  @Public()
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.announcements.getPublic(id);
  }

  // ---------------- écriture

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.ANNOUNCEMENT_CREATE)
  @Post()
  @ApiOperation({ summary: 'Préparer une annonce (toujours en brouillon)' })
  create(@CurrentUser() actor: AuthUser, @Body() dto: CreateAnnouncementDto) {
    return this.announcements.create(actor, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.ANNOUNCEMENT_UPDATE)
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAnnouncementDto,
  ) {
    return this.announcements.update(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.ANNOUNCEMENT_UPDATE)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut (la permission exigée dépend de la transition)' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.announcements.changeStatus(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.ANNOUNCEMENT_DELETE)
  @HttpCode(204)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.announcements.remove(id);
  }
}
