import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { pickLocalized } from '../common/utils/localize.js';
import { AppNotification } from './entities/app-notification.entity.js';
import { DeviceToken } from './entities/device-token.entity.js';
import { NotificationAudience } from './enums/notification.enums.js';
import { PREFERENCE_COLUMN } from './notification-preferences.js';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const CHUNK_SIZE = 100; // limite de l'API Expo par requête

interface Recipient {
  token: string;
  language: string;
}

interface ExpoMessage {
  to: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  sound: 'default';
  channelId: 'default';
}

interface ExpoTicket {
  status: 'ok' | 'error';
  id?: string;
  message?: string;
  details?: { error?: string };
}

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);
  private readonly enabled: boolean;
  private readonly accessToken: string;

  constructor(
    config: ConfigService,
    private readonly dataSource: DataSource,
    @InjectRepository(AppNotification) private readonly notifications: Repository<AppNotification>,
    @InjectRepository(DeviceToken) private readonly devices: Repository<DeviceToken>,
  ) {
    this.enabled = config.get<boolean>('PUSH_ENABLED', true);
    this.accessToken = config.get<string>('EXPO_ACCESS_TOKEN', '');
  }

  /** Envoie une notification à ses destinataires et enregistre le résultat. Ne lève jamais d'erreur. */
  async deliver(notification: AppNotification): Promise<void> {
    try {
      const recipients = await this.findRecipients(notification);

      if (!this.enabled) {
        await this.notifications.update(
          { id: notification.id },
          { pushRecipients: recipients.length, pushFailures: 0 },
        );
        this.logger.log(
          `Push désactivé (PUSH_ENABLED=false) : notification #${notification.id}, ${recipients.length} destinataire(s)`,
        );
        return;
      }

      const messages: ExpoMessage[] = recipients.map((r) => ({
        to: r.token,
        title: pickLocalized(notification.title, r.language),
        body: pickLocalized(notification.body, r.language).slice(0, 200),
        data: { notificationId: notification.id, ...(notification.payload ?? {}) },
        sound: 'default',
        channelId: 'default',
      }));

      let failures = 0;
      const invalidTokens: string[] = [];

      for (let i = 0; i < messages.length; i += CHUNK_SIZE) {
        const chunk = messages.slice(i, i + CHUNK_SIZE);
        try {
          const tickets = await this.sendChunk(chunk);
          tickets.forEach((ticket, index) => {
            if (ticket.status === 'ok') return;
            failures++;
            if (ticket.details?.error === 'DeviceNotRegistered') invalidTokens.push(chunk[index].to);
          });
        } catch (error) {
          failures += chunk.length;
          this.logger.warn(`Envoi Expo en échec pour ${chunk.length} message(s) : ${(error as Error).message}`);
        }
      }

      if (invalidTokens.length) {
        await this.devices.delete({ expoPushToken: In(invalidTokens) });
        this.logger.log(`${invalidTokens.length} jeton(s) d'appareil invalide(s) supprimé(s)`);
      }

      await this.notifications.update(
        { id: notification.id },
        { pushRecipients: messages.length, pushFailures: failures, sentAt: new Date() },
      );
      this.logger.log(
        `Notification #${notification.id} envoyée : ${messages.length - failures}/${messages.length} réussie(s)`,
      );
    } catch (error) {
      this.logger.error(`Échec de l'envoi de la notification #${notification.id}`, error as Error);
    }
  }

  // ------------------------------------------------------------ privé

  /**
   * Appareils visés par la notification. Un appareil lié à un compte n'est retenu que si le compte
   * est actif et a activé la catégorie ; un appareil anonyme (visiteur) reçoit les notifications publiques.
   */
  private async findRecipients(n: AppNotification): Promise<Recipient[]> {
    const where: string[] = [];
    const params: unknown[] = [];

    switch (n.audience) {
      case NotificationAudience.MEMBERS:
        where.push('d.user_id IS NOT NULL');
        break;
      case NotificationAudience.ROLE:
        where.push('u.role_id = ?');
        params.push(n.targetRoleId);
        break;
      case NotificationAudience.USER:
        where.push('d.user_id = ?');
        params.push(n.targetUserId);
        break;
    }

    const column = PREFERENCE_COLUMN[n.type];
    where.push(`(d.user_id IS NULL OR (u.status = 'active' AND COALESCE(p.${column}, 1) = 1))`);

    const rows: Array<{ token: string; language: string }> = await this.dataSource.query(
      `SELECT d.expo_push_token AS token, d.language AS language
         FROM device_tokens d
         LEFT JOIN users u ON u.id = d.user_id
         LEFT JOIN user_preferences p ON p.user_id = d.user_id
        WHERE ${where.join(' AND ')}`,
      params,
    );
    return rows;
  }

  private async sendChunk(messages: ExpoMessage[]): Promise<ExpoTicket[]> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (this.accessToken) headers.Authorization = `Bearer ${this.accessToken}`;

    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(messages),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Expo a répondu HTTP ${response.status}`);

    const json = (await response.json()) as { data?: ExpoTicket[] };
    return json.data ?? [];
  }
}
