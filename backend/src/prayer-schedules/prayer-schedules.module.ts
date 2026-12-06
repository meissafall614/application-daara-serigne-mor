import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { PrayerSchedule } from './entities/prayer-schedule.entity.js';
import { PrayerTime } from './entities/prayer-time.entity.js';
import { PrayerSchedulesController } from './prayer-schedules.controller.js';
import { PrayerSchedulesService } from './prayer-schedules.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([PrayerSchedule, PrayerTime]), PermissionsModule],
  controllers: [PrayerSchedulesController],
  providers: [PrayerSchedulesService],
})
export class PrayerSchedulesModule {}
