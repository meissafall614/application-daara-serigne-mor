import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsEnum, IsOptional } from 'class-validator';
import { PublicationStatus } from '../enums/publication-status.enum.js';

export class StatusOnlyDto {
  @ApiProperty({ enum: PublicationStatus })
  @IsEnum(PublicationStatus)
  status: PublicationStatus;

  @ApiPropertyOptional({
    default: true,
    description: 'false : publier sans envoyer de notification (ex. archives)',
  })
  @IsOptional()
  @IsBoolean()
  notify?: boolean;
}

export class ChangeStatusDto extends StatusOnlyDto {
  @ApiPropertyOptional({
    description: 'Date de publication à afficher (utile pour les archives). Défaut : maintenant.',
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}
