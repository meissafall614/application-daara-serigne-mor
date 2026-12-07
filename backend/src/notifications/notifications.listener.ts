import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  CONTENT_EVENT_CANCELLED,
  CONTENT_PUBLISHED,
  type ContentPublishedEvent,
} from '../common/events/content-events.js';
import { NotificationsService } from './notifications.service.js';

@Injectable()
export class NotificationsListener {
  private readonly logger = new Logger(NotificationsListener.name);

  constructor(private readonly notifications: NotificationsService) {}

  @OnEvent(CONTENT_PUBLISHED)
  async onPublished(event: ContentPublishedEvent): Promise<void> {
    try {
      await this.notifications.notifyContent(event.type, event.id, event.title);
    } catch (error) {
      this.logger.error(`Notification de publication ${event.type} #${event.id} en échec`, error as Error);
    }
  }

  @OnEvent(CONTENT_EVENT_CANCELLED)
  async onEventCancelled(event: ContentPublishedEvent): Promise<void> {
    try {
      await this.notifications.notifyContent('event_cancelled', event.id, event.title);
    } catch (error) {
      this.logger.error(`Notification d'annulation #${event.id} en échec`, error as Error);
    }
  }
}
