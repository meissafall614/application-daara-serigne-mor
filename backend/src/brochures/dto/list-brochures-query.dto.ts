import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { Language } from '../../common/enums/language.enum.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';

export class ListBrochuresQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Recherche dans le titre' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ enum: [Language.FR, Language.AR] })
  @IsOptional()
  @IsIn([Language.FR, Language.AR])
  language?: Language;
}

export class ListBrochuresStaffQueryDto extends ListBrochuresQueryDto {
  @ApiPropertyOptional({ enum: PublicationStatus })
  @IsOptional()
  @IsEnum(PublicationStatus)
  status?: PublicationStatus;
}
