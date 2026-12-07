import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContentModule } from '../content/content.module.js';
import { ViewHistory } from './entities/view-history.entity.js';
import { HistoryController } from './history.controller.js';
import { HistoryService } from './history.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([ViewHistory]), ContentModule],
  controllers: [HistoryController],
  providers: [HistoryService],
})
export class HistoryModule {}
