import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';
import { BiographySectionType } from '../enums/biography-section-type.enum.js';

export class ListSectionsQueryDto {
  @ApiPropertyOptional({ enum: BiographySectionType })
  @IsOptional()
  @IsEnum(BiographySectionType)
  type?: BiographySectionType;
}

export class ListSectionsStaffQueryDto extends ListSectionsQueryDto {
  @ApiPropertyOptional({ enum: PublicationStatus })
  @IsOptional()
  @IsEnum(PublicationStatus)
  status?: PublicationStatus;
}
