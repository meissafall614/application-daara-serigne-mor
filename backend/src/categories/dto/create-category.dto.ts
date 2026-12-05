import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { CategoryType } from '../enums/category-type.enum.js';

export class CategoryNameDto {
  @ApiProperty({ example: 'Ramadan' })
  @IsString()
  @Length(2, 100)
  fr: string;

  @ApiPropertyOptional({ example: 'رمضان' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  ar?: string;
}

export class CreateCategoryDto {
  @ApiProperty({ enum: CategoryType })
  @IsEnum(CategoryType)
  type: CategoryType;

  @ApiProperty({ type: CategoryNameDto })
  @ValidateNested()
  @Type(() => CategoryNameDto)
  name: CategoryNameDto;

  @ApiPropertyOptional({ description: 'Généré à partir du nom français si absent' })
  @IsOptional()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'Slug invalide (minuscules, chiffres, tirets)' })
  @Length(2, 100)
  slug?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
