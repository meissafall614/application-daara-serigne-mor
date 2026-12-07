import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceToken } from '../notifications/entities/device-token.entity.js';
import { UserPreferences } from './entities/user-preferences.entity.js';
import { PreferencesController } from './preferences.controller.js';
import { PreferencesService } from './preferences.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserPreferences, DeviceToken])],
  controllers: [PreferencesController],
  providers: [PreferencesService],
})
export class PreferencesModule {}
