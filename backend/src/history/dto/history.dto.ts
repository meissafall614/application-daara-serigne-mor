import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { ContentType } from '../../content/content-type.enum.js';

const TRACKED = [ContentType.BROCHURE, ContentType.VIDEO];

export class RecordViewDto {
  @ApiProperty({ enum: TRACKED })
  @IsIn(TRACKED)
  type: ContentType;

  @ApiProperty()
  @IsInt()
  @Min(1)
  targetId: number;
}

export class ListHistoryQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: TRACKED })
  @IsOptional()
  @IsIn(TRACKED)
  type?: ContentType;
}
