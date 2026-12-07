import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { Language } from '../../common/enums/language.enum.js';

export class UpdatePreferencesDto {
  @ApiPropertyOptional({ enum: [Language.FR, Language.AR] })
  @IsOptional()
  @IsIn([Language.FR, Language.AR])
  language?: Language;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() notifyPrayers?: boolean;

  @ApiPropertyOptional({ description: 'Minutes avant la prière (0 = aucun rappel)', minimum: 0, maximum: 120 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  prayerReminderMinutes?: number;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() notifyBrochures?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() notifyVideos?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() notifyEvents?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() notifyAnnouncements?: boolean;
}
