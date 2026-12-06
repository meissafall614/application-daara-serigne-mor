import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsISO8601, IsOptional, Matches, ValidateNested } from 'class-validator';
import { LocalizedLongTextDto, LocalizedShortTextDto } from '../../common/dto/localized-text.dto.js';

export class CreateAnnouncementDto {
  @ApiProperty({ type: LocalizedShortTextDto })
  @ValidateNested()
  @Type(() => LocalizedShortTextDto)
  title: LocalizedShortTextDto;

  @ApiProperty({ type: LocalizedLongTextDto, description: 'Texte brut ou Markdown' })
  @ValidateNested()
  @Type(() => LocalizedLongTextDto)
  body: LocalizedLongTextDto;

  @ApiPropertyOptional({ description: 'Épingler en tête de liste (exige le droit de publier)' })
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @ApiPropertyOptional({
    example: '2026-12-31T23:59:00Z',
    description: 'null pour retirer l’expiration',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  @Matches(/(Z|[+-]\d{2}:\d{2})$/, {
    message: 'La date doit préciser le fuseau (ex. 2026-12-31T23:59:00Z)',
  })
  expiresAt?: string;
}
