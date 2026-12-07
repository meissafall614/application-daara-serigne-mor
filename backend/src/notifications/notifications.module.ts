import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from '../roles/entities/role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { DevicesController } from './devices.controller.js';
import { DevicesService } from './devices.service.js';
import { AppNotification } from './entities/app-notification.entity.js';
import { DeviceToken } from './entities/device-token.entity.js';
import { NotificationRead } from './entities/notification-read.entity.js';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsListener } from './notifications.listener.js';
import { NotificationsService } from './notifications.service.js';
import { PushService } from './push.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([AppNotification, NotificationRead, DeviceToken, Role, User]),
  ],
  controllers: [NotificationsController, DevicesController],
  providers: [NotificationsService, NotificationsListener, PushService, DevicesService],
  exports: [NotificationsService, TypeOrmModule],
})
export class NotificationsModule {}
