import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaModule } from '../media/media.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { CalendarEvent } from './entities/calendar-event.entity.js';
import { EventStatusScheduler } from './event-status.scheduler.js';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([CalendarEvent]), MediaModule, PermissionsModule],
  controllers: [EventsController],
  providers: [EventsService, EventStatusScheduler],
  exports: [EventsService],
})
export class EventsModule {}
