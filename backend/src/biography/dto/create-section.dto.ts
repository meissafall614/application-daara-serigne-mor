import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Length, Max, Min, ValidateNested } from 'class-validator';
import { BiographySectionType } from '../enums/biography-section-type.enum.js';

export class LocalizedTitleDto {
  @ApiProperty() @IsString() @Length(2, 200) fr: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 200) ar?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 200) wo?: string;
}

export class LocalizedBodyDto {
  @ApiProperty() @IsString() @Length(1, 20_000) fr: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 20_000) ar?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @Length(1, 20_000) wo?: string;
}

export class CreateSectionDto {
  @ApiProperty({ enum: BiographySectionType })
  @IsEnum(BiographySectionType)
  sectionType: BiographySectionType;

  @ApiProperty({ type: LocalizedTitleDto })
  @ValidateNested()
  @Type(() => LocalizedTitleDto)
  title: LocalizedTitleDto;

  @ApiProperty({ type: LocalizedBodyDto, description: 'Texte brut ou Markdown' })
  @ValidateNested()
  @Type(() => LocalizedBodyDto)
  body: LocalizedBodyDto;

  @ApiPropertyOptional({ description: 'Image téléversée via POST /media' })
  @IsOptional()
  @IsInt()
  @Min(1)
  imageId?: number;

  @ApiPropertyOptional({ description: 'Année (chronologie)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2200)
  year?: number;
}
