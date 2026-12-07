import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Brochure } from '../brochures/entities/brochure.entity.js';
import { CalendarEvent } from '../events/entities/calendar-event.entity.js';
import { Video } from '../videos/entities/video.entity.js';
import { ContentResolver } from './content-resolver.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Brochure, Video, CalendarEvent])],
  providers: [ContentResolver],
  exports: [ContentResolver],
})
export class ContentModule {}
