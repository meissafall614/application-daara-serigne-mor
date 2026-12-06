import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';
import { PrayerName } from '../enums/prayer-name.enum.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class PrayerTimeDto {
  @ApiProperty({ enum: PrayerName })
  @IsEnum(PrayerName)
  prayer: PrayerName;

  @ApiProperty({ example: '06:07', description: 'Format HH:mm' })
  @Matches(TIME, { message: 'Heure invalide (format HH:mm attendu)' })
  time: string;
}

export class CreatePrayerScheduleDto {
  @ApiPropertyOptional({ example: 'Du 04/12/2026 au 10/12/2026', description: 'Généré si absent' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Length(3, 150)
  title?: string;

  @ApiProperty({ example: '2026-12-04' })
  @Matches(DATE, { message: 'Date invalide (format AAAA-MM-JJ attendu)' })
  @IsISO8601({ strict: true })
  startDate: string;

  @ApiProperty({ example: '2026-12-10' })
  @Matches(DATE, { message: 'Date invalide (format AAAA-MM-JJ attendu)' })
  @IsISO8601({ strict: true })
  endDate: string;

  @ApiProperty({ type: [PrayerTimeDto], description: 'Les six horaires, dans n’importe quel ordre' })
  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => PrayerTimeDto)
  times: PrayerTimeDto[];
}
