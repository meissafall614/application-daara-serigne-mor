import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { PublicationStatus } from '../../common/enums/publication-status.enum.js';

export class ChangeScheduleStatusDto {
  @ApiProperty({ enum: PublicationStatus })
  @IsEnum(PublicationStatus)
  status: PublicationStatus;
}
