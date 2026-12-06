import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaModule } from '../media/media.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { BiographyController } from './biography.controller.js';
import { BiographyService } from './biography.service.js';
import { BiographySection } from './entities/biography-section.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([BiographySection]), MediaModule, PermissionsModule],
  controllers: [BiographyController],
  providers: [BiographyService],
})
export class BiographyModule {}
