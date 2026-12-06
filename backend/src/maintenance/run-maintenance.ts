import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { EventsService } from '../events/events.service.js';
import { MaintenanceService } from './maintenance.service.js';

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });
  await app.get(EventsService).syncStatuses();
  await app.get(MaintenanceService).runAll();
  await app.close();
}

void run().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
