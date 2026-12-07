import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';
import { LocalizedShortTextDto } from '../../common/dto/localized-text.dto.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { RoleName } from '../../roles/enums/role-name.enum.js';
import {
  DEEP_LINK_SCREENS,
  type DeepLinkScreen,
  NotificationAudience,
  NotificationType,
} from '../enums/notification.enums.js';

export class NotificationBodyDto {
  @ApiProperty() @IsString() @Length(1, 300) fr: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 300) ar?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 300) wo?: string;
}

export class DeepLinkDto {
  @ApiProperty({ enum: DEEP_LINK_SCREENS })
  @IsIn(DEEP_LINK_SCREENS)
  screen: DeepLinkScreen;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;
}

export class CreateNotificationDto {
  @ApiProperty({ enum: NotificationType, description: 'Détermine la préférence utilisateur appliquée' })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ type: LocalizedShortTextDto })
  @ValidateNested()
  @Type(() => LocalizedShortTextDto)
  title: LocalizedShortTextDto;

  @ApiProperty({ type: NotificationBodyDto })
  @ValidateNested()
  @Type(() => NotificationBodyDto)
  body: NotificationBodyDto;

  @ApiProperty({ enum: NotificationAudience })
  @IsEnum(NotificationAudience)
  audience: NotificationAudience;

  @ApiPropertyOptional({ enum: RoleName, description: 'Obligatoire si audience = role' })
  @IsOptional()
  @IsEnum(RoleName)
  targetRole?: RoleName;

  @ApiPropertyOptional({ description: 'Obligatoire si audience = user' })
  @IsOptional()
  @IsInt()
  @Min(1)
  targetUserId?: number;

  @ApiPropertyOptional({ type: DeepLinkDto, description: 'Écran à ouvrir au toucher' })
  @IsOptional()
  @ValidateNested()
  @Type(() => DeepLinkDto)
  payload?: DeepLinkDto;
}

export class ListNotificationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  unreadOnly?: boolean;
}
