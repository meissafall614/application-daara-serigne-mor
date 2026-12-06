import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Language } from '../../common/enums/language.enum.js';
import { VideoSource } from '../enums/video-source.enum.js';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateVideoDto {
  @ApiProperty({ example: 'Les enseignements de Serigne Mor Diop' })
  @Transform(trim)
  @IsString()
  @Length(2, 255)
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiProperty({ description: 'Catégorie de type « video »' })
  @IsInt()
  @Min(1)
  categoryId: number;

  @ApiProperty({ enum: Language })
  @IsEnum(Language)
  language: Language;

  @ApiProperty({ enum: VideoSource })
  @IsEnum(VideoSource)
  source: VideoSource;

  @ApiPropertyOptional({ description: 'Obligatoire si source = upload (id renvoyé par POST /media)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  fileId?: number;

  @ApiPropertyOptional({ description: 'Obligatoire si source = external (YouTube, Vimeo, Facebook)' })
  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(500)
  externalUrl?: string;

  @ApiPropertyOptional({ description: 'Image téléversée via POST /media' })
  @IsOptional()
  @IsInt()
  @Min(1)
  thumbnailId?: number;

  @ApiPropertyOptional({ description: 'Durée en secondes' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(86_400)
  durationSeconds?: number;
}
