import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { DeviceToken } from '../notifications/entities/device-token.entity.js';
import { UpdatePreferencesDto } from './dto/update-preferences.dto.js';
import { UserPreferences } from './entities/user-preferences.entity.js';

const toResponse = (p: UserPreferences) => ({
  language: p.language,
  notifyPrayers: p.notifyPrayers,
  prayerReminderMinutes: p.prayerReminderMinutes,
  notifyBrochures: p.notifyBrochures,
  notifyVideos: p.notifyVideos,
  notifyEvents: p.notifyEvents,
  notifyAnnouncements: p.notifyAnnouncements,
});

@Injectable()
export class PreferencesService {
  constructor(
    @InjectRepository(UserPreferences) private readonly repo: Repository<UserPreferences>,
    @InjectRepository(DeviceToken) private readonly devices: Repository<DeviceToken>,
  ) {}

  /** Crée les préférences par défaut à la première lecture. */
  async get(userId: number) {
    await this.repo.createQueryBuilder().insert().values({ userId }).orIgnore().execute();
    return toResponse(await this.repo.findOneByOrFail({ userId }));
  }

  async update(userId: number, dto: UpdatePreferencesDto) {
    await this.get(userId);

    const changes: QueryDeepPartialEntity<UserPreferences> = {};
    for (const key of [
      'language',
      'notifyPrayers',
      'prayerReminderMinutes',
      'notifyBrochures',
      'notifyVideos',
      'notifyEvents',
      'notifyAnnouncements',
    ] as const) {
      const value = dto[key];
      if (value !== undefined && value !== null) (changes as Record<string, unknown>)[key] = value;
    }

    if (Object.keys(changes).length) await this.repo.update({ userId }, changes);

    // Les notifications push suivent la langue choisie
    if (dto.language) await this.devices.update({ userId }, { language: dto.language });

    return toResponse(await this.repo.findOneByOrFail({ userId }));
  }
}
