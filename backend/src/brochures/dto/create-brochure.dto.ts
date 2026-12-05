import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';
import { Language } from '../../common/enums/language.enum.js';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateBrochureDto {
  @ApiProperty({ example: 'Brochure N°1' })
  @Transform(trim)
  @IsString()
  @Length(2, 255)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiProperty({ description: 'Catégorie de type « brochure »' })
  @IsInt()
  @Min(1)
  categoryId: number;

  @ApiProperty({ enum: [Language.FR, Language.AR] })
  @IsIn([Language.FR, Language.AR])
  language: Language;

  @ApiProperty({ description: 'Id du PDF téléversé via POST /media' })
  @IsInt()
  @Min(1)
  fileId: number;

  @ApiPropertyOptional({ description: 'Id de l’image de couverture téléversée via POST /media' })
  @IsOptional()
  @IsInt()
  @Min(1)
  coverId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5000)
  pageCount?: number;
}
