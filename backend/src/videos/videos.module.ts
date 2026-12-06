import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesModule } from '../categories/categories.module.js';
import { MediaModule } from '../media/media.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { Video } from './entities/video.entity.js';
import { VideosController } from './videos.controller.js';
import { VideosService } from './videos.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Video]), CategoriesModule, MediaModule, PermissionsModule],
  controllers: [VideosController],
  providers: [VideosService],
})
export class VideosModule {}
