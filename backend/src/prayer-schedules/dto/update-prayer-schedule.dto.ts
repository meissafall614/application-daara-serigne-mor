import { PartialType } from '@nestjs/swagger';
import { CreatePrayerScheduleDto } from './create-prayer-schedule.dto.js';

export class UpdatePrayerScheduleDto extends PartialType(CreatePrayerScheduleDto) {}
