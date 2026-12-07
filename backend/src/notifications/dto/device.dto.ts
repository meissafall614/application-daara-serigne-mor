import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, Matches } from 'class-validator';
import { Language } from '../../common/enums/language.enum.js';
import { DevicePlatform } from '../enums/notification.enums.js';

const EXPO_TOKEN = /^(Expo|Exponent)PushToken\[[A-Za-z0-9_-]{10,}\]$/;

export class RegisterDeviceDto {
  @ApiProperty({ example: 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]' })
  @Matches(EXPO_TOKEN, { message: 'Jeton de notification Expo invalide' })
  expoPushToken: string;

  @ApiProperty({ enum: DevicePlatform })
  @IsEnum(DevicePlatform)
  platform: DevicePlatform;

  @ApiPropertyOptional({ enum: [Language.FR, Language.AR] })
  @IsOptional()
  @IsIn([Language.FR, Language.AR])
  language?: Language;
}

export class UnregisterDeviceDto {
  @ApiProperty()
  @Matches(EXPO_TOKEN, { message: 'Jeton de notification Expo invalide' })
  expoPushToken: string;
}
