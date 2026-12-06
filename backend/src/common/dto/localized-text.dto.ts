import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class LocalizedShortTextDto {
  @ApiProperty({ example: 'Gamou Annuel' }) @IsString() @Length(2, 200) fr: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 200) ar?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 200) wo?: string;
}

export class LocalizedLongTextDto {
  @ApiProperty() @IsString() @Length(1, 20_000) fr: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 20_000) ar?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 20_000) wo?: string;
}
