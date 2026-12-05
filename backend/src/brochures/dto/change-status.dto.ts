import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';

export class ChangeStatusDto {
  @ApiProperty({ enum: PublicationStatus })
  @IsEnum(PublicationStatus)
  status: PublicationStatus;

  @ApiPropertyOptional({
    description: 'Date de publication à afficher (utile pour les archives). Défaut : maintenant.',
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}
