import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { CreateNotificationDto, ListNotificationsQueryDto } from './dto/notification.dto.js';
import { NotificationsService } from './notifications.service.js';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  // ---------------- boîte de réception (tout utilisateur connecté)

  @Get()
  @ApiOperation({ summary: 'Ma boîte de réception (?unreadOnly=true)' })
  list(@CurrentUser() user: AuthUser, @Query() query: ListNotificationsQueryDto) {
    return this.notifications.listInbox(user, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Nombre de notifications non lues' })
  unreadCount(@CurrentUser() user: AuthUser) {
    return this.notifications.unreadCount(user);
  }

  // ---------------- back-office

  @RequirePermissions(PermissionCode.NOTIFICATION_SEND)
  @Get('manage')
  @ApiOperation({ summary: 'Historique des notifications envoyées, avec le résultat du push' })
  listStaff(@Query() query: PaginationQueryDto) {
    return this.notifications.listStaff(query);
  }

  @RequirePermissions(PermissionCode.NOTIFICATION_SEND)
  @Post()
  @ApiOperation({ summary: 'Envoyer une notification (tous, membres, un rôle ou un utilisateur)' })
  send(@CurrentUser() actor: AuthUser, @Body() dto: CreateNotificationDto) {
    return this.notifications.create(actor, dto);
  }

  // ---------------- état lu

  @SkipAudit()
  @HttpCode(204)
  @Post('read-all')
  @ApiOperation({ summary: 'Marquer toutes mes notifications comme lues' })
  async readAll(@CurrentUser() user: AuthUser): Promise<void> {
    await this.notifications.markAllRead(user);
  }

  @SkipAudit()
  @HttpCode(204)
  @Patch(':id/read')
  @ApiOperation({ summary: 'Marquer une notification comme lue (idempotent)' })
  async read(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.notifications.markRead(user, id);
  }
}
