import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { LocalizedLongTextDto, LocalizedShortTextDto } from '../../common/dto/localized-text.dto.js';
import { EventType } from '../enums/event.enums.js';

const WITH_ZONE = /(Z|[+-]\d{2}:\d{2})$/;
const ZONE_MESSAGE = 'La date doit préciser le fuseau (ex. 2026-12-20T10:00:00Z)';
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateEventDto {
  @ApiProperty({ enum: EventType })
  @IsEnum(EventType)
  type: EventType;

  @ApiProperty({ type: LocalizedShortTextDto })
  @ValidateNested()
  @Type(() => LocalizedShortTextDto)
  title: LocalizedShortTextDto;

  @ApiPropertyOptional({ type: LocalizedLongTextDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocalizedLongTextDto)
  description?: LocalizedLongTextDto;

  @ApiProperty({ example: '2026-12-20T10:00:00Z' })
  @IsISO8601({ strict: true })
  @Matches(WITH_ZONE, { message: ZONE_MESSAGE })
  startsAt: string;

  @ApiPropertyOptional({ example: '2026-12-21T06:00:00Z' })
  @IsOptional()
  @IsISO8601({ strict: true })
  @Matches(WITH_ZONE, { message: ZONE_MESSAGE })
  endsAt?: string;

  @ApiProperty({ example: 'Dakar' })
  @Transform(trim)
  @IsString()
  @Length(2, 190)
  locationName: string;

  @ApiPropertyOptional({ example: 14.7167 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({ example: -17.4677 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({ description: 'Affiche : image téléversée via POST /media' })
  @IsOptional()
  @IsInt()
  @Min(1)
  posterId?: number;
}
