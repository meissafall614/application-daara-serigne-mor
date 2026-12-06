import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';

export enum ScheduleScope {
  ALL = 'all',
  PAST = 'past',
  UPCOMING = 'upcoming',
}

export class ListSchedulesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ScheduleScope, default: ScheduleScope.ALL })
  @IsOptional()
  @IsEnum(ScheduleScope)
  scope: ScheduleScope = ScheduleScope.ALL;
}

export class ListSchedulesStaffQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: PublicationStatus })
  @IsOptional()
  @IsEnum(PublicationStatus)
  status?: PublicationStatus;
}
