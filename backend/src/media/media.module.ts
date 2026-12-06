import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MediaFile } from './entities/media-file.entity.js';
import { FilesController } from './files.controller.js';
import { MediaController } from './media.controller.js';
import { MediaService } from './media.service.js';
import { StorageService } from './storage.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([MediaFile])],
  controllers: [MediaController, FilesController],
  providers: [MediaService, StorageService],
  exports: [MediaService, StorageService, TypeOrmModule],
})
export class MediaModule {}
