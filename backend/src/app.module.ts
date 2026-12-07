import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnnouncementsModule } from './announcements/announcements.module.js';
import { AuditModule } from './audit/audit.module.js';
import { AuthModule } from './auth/auth.module.js';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { BiographyModule } from './biography/biography.module.js';
import { BrochuresModule } from './brochures/brochures.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { buildDataSourceOptions } from './config/database.config.js';
import { envValidationSchema } from './config/env.validation.js';
import { EventsModule } from './events/events.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { HealthModule } from './health/health.module.js';
import { HistoryModule } from './history/history.module.js';
import { MaintenanceModule } from './maintenance/maintenance.module.js';
import { MediaModule } from './media/media.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { PermissionsGuard } from './permissions/guards/permissions.guard.js';
import { PermissionsModule } from './permissions/permissions.module.js';
import { PrayerSchedulesModule } from './prayer-schedules/prayer-schedules.module.js';
import { PreferencesModule } from './preferences/preferences.module.js';
import { RolesModule } from './roles/roles.module.js';
import { UsersModule } from './users/users.module.js';
import { VideosModule } from './videos/videos.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...buildDataSourceOptions({
          NODE_ENV: config.get('NODE_ENV'),
          DB_HOST: config.get('DB_HOST'),
          DB_PORT: config.get('DB_PORT'),
          DB_NAME: config.get('DB_NAME'),
          DB_USER: config.get('DB_USER'),
          DB_PASSWORD: config.get('DB_PASSWORD'),
        } as NodeJS.ProcessEnv),
        autoLoadEntities: true,
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    HealthModule,
    PermissionsModule,
    RolesModule,
    UsersModule,
    AuthModule,
    MediaModule,
    CategoriesModule,
    BrochuresModule,
    PrayerSchedulesModule,
    VideosModule,
    BiographyModule,
    EventsModule,
    AnnouncementsModule,
    MaintenanceModule,
    FavoritesModule,
    HistoryModule,
    PreferencesModule,
    NotificationsModule,
    AuditModule,
  ],
  providers: [
    // Ordre d'exécution : 1) débit, 2) authentification, 3) permissions
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
