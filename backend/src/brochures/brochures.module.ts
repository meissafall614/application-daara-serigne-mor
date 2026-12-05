import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesModule } from '../categories/categories.module.js';
import { MediaModule } from '../media/media.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { BrochuresController } from './brochures.controller.js';
import { BrochuresService } from './brochures.service.js';
import { Brochure } from './entities/brochure.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Brochure]), CategoriesModule, MediaModule, PermissionsModule],
  controllers: [BrochuresController],
  providers: [BrochuresService],
})
export class BrochuresModule {}
