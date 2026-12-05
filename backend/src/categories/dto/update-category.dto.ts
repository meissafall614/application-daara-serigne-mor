import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto.js';

// Le type (brochure / vidéo) ne change jamais après création.
export class UpdateCategoryDto extends PartialType(OmitType(CreateCategoryDto, ['type'] as const)) {}
