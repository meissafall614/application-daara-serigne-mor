import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegisterDeviceDto } from './dto/device.dto.js';
import { DeviceToken } from './entities/device-token.entity.js';

@Injectable()
export class DevicesService {
  constructor(@InjectRepository(DeviceToken) private readonly repo: Repository<DeviceToken>) {}

  /**
   * À appeler à chaque lancement de l'application. Le jeton est rattaché au compte connecté,
   * ou détaché (null) si l'utilisateur est un visiteur : un téléphone partagé ne reçoit donc
   * jamais les notifications personnelles du compte précédent.
   */
  async register(userId: number | null, dto: RegisterDeviceDto): Promise<void> {
    await this.repo.upsert(
      {
        expoPushToken: dto.expoPushToken,
        platform: dto.platform,
        userId,
        lastSeenAt: new Date(),
        ...(dto.language ? { language: dto.language } : {}),
      },
      ['expoPushToken'],
    );
  }

  async unregister(expoPushToken: string): Promise<void> {
    await this.repo.delete({ expoPushToken });
  }
}
