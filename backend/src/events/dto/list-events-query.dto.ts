import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import { EventStatus, EventType } from '../enums/event.enums.js';

export class ListEventsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: EventStatus, description: 'À venir, en cours, terminé ou annulé' })
  @IsOptional()
  @IsEnum(EventStatus)
  status?: EventStatus;

  @ApiPropertyOptional({ enum: EventType })
  @IsOptional()
  @IsEnum(EventType)
  type?: EventType;

  @ApiPropertyOptional({ description: 'Recherche dans le titre (toutes langues)' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class ListEventsStaffQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: PublicationStatus, description: 'Statut de publication' })
  @IsOptional()
  @IsEnum(PublicationStatus)
  status?: PublicationStatus;

  @ApiPropertyOptional({ enum: EventStatus })
  @IsOptional()
  @IsEnum(EventStatus)
  eventStatus?: EventStatus;

  @ApiPropertyOptional({ enum: EventType })
  @IsOptional()
  @IsEnum(EventType)
  type?: EventType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
