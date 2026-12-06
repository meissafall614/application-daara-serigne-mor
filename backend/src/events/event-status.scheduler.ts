import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventsService } from './events.service.js';

@Injectable()
export class EventStatusScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(EventStatusScheduler.name);
  private running = false;

  constructor(private readonly events: EventsService) {}

  /** Rattrape les changements survenus pendant un arrêt du serveur. */
  async onApplicationBootstrap() {
    await this.run();
  }

  @Cron(CronExpression.EVERY_MINUTE, { name: 'event-status-sync' })
  async run() {
    if (this.running) return;
    this.running = true;
    try {
      await this.events.syncStatuses();
    } catch (error) {
      this.logger.error('Échec de la mise à jour des statuts d’événements', error as Error);
    } finally {
      this.running = false;
    }
  }
}
