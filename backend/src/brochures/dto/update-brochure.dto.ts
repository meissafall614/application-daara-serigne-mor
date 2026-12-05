import { PartialType } from '@nestjs/swagger';
import { CreateBrochureDto } from './create-brochure.dto.js';

export class UpdateBrochureDto extends PartialType(CreateBrochureDto) {}
