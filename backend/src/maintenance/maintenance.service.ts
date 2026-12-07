import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { readdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { DataSource, LessThan, Repository } from 'typeorm';
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';
import { MediaFile } from '../media/entities/media-file.entity.js';
import { ALL_USAGES } from '../media/media-usage.js';
import { StorageService } from '../media/storage.service.js';
import { UPLOAD_TMP_DIR } from '../media/upload-tmp.js';

/** Seuls les fichiers au nom généré par l'application (AAAA/MM/uuid.ext) peuvent être supprimés du disque. */
const STORED_KEY = /^\d{4}\/\d{2}\/[0-9a-f-]{36}\.(pdf|jpg|png|webp|mp4|webm)$/;

/** Un téléversement interrompu laisse un fichier temporaire : on le supprime après 2 heures. */
const TMP_MAX_AGE_MS = 2 * 3_600_000;

@Injectable()
export class MaintenanceService {
  private readonly logger = new Logger(MaintenanceService.name);
  private readonly graceMs: number;

  constructor(
    config: ConfigService,
    @InjectRepository(RefreshToken) private readonly tokens: Repository<RefreshToken>,
    @InjectRepository(MediaFile) private readonly mediaFiles: Repository<MediaFile>,
    private readonly dataSource: DataSource,
    private readonly storage: StorageService,
  ) {
    this.graceMs = config.get<number>('MAINTENANCE_ORPHAN_GRACE_HOURS', 24) * 3_600_000;
  }

  @Cron('0 30 3 * * *', { name: 'cleanup-files', timeZone: 'Africa/Dakar' })
  async scheduledFileCleanup() {
    await this.safely('nettoyage des fichiers', () => this.cleanupFiles());
  }

  @Cron('0 45 3 * * *', { name: 'cleanup-tokens', timeZone: 'Africa/Dakar' })
  async scheduledTokenCleanup() {
    await this.safely('nettoyage des jetons', () => this.cleanupExpiredTokens());
  }

  @Cron('0 50 3 * * *', { name: 'cleanup-notifications', timeZone: 'Africa/Dakar' })
  async scheduledNotificationCleanup() {
    await this.safely('nettoyage des notifications', () => this.cleanupNotificationsAndDevices());
  }

  async runAll(): Promise<void> {
    await this.cleanupFiles();
    await this.cleanupExpiredTokens();
    await this.cleanupNotificationsAndDevices();
  }

  async cleanupFiles(): Promise<void> {
    const records = await this.deleteOrphanRecords();
    const stray = await this.deleteStrayFiles();
    const tmp = await this.deleteStaleTempFiles();
    this.logger.log(
      `Fichiers nettoyés : ${records} enregistrement(s) orphelin(s), ${stray} fichier(s) sans enregistrement, ${tmp} temporaire(s)`,
    );
  }

  /** Jetons de rafraîchissement expirés (un jeton révoqué mais valide est conservé : il détecte les rejeux). */
  async cleanupExpiredTokens(): Promise<number> {
    const result = await this.tokens.delete({ expiresAt: LessThan(new Date()) });
    const count = result.affected ?? 0;
    this.logger.log(`Jetons de rafraîchissement expirés supprimés : ${count}`);
    return count;
  }

  /**
   * Notifications de plus de 180 jours (la boîte de réception n'en affiche que 90)
   * et appareils jamais revus depuis 270 jours (application sans doute désinstallée :
   * l'application doit donc s'enregistrer à chaque lancement).
   */
  async cleanupNotificationsAndDevices(): Promise<void> {
    const notificationsCutoff = new Date(Date.now() - 180 * 86_400_000);
    const devicesCutoff = new Date(Date.now() - 270 * 86_400_000);

    const notifications: { affectedRows?: number } = await this.dataSource.query(
      'DELETE FROM notifications WHERE created_at < ?',
      [notificationsCutoff],
    );
    const devices: { affectedRows?: number } = await this.dataSource.query(
      'DELETE FROM device_tokens WHERE last_seen_at < ?',
      [devicesCutoff],
    );
    this.logger.log(
      `Notifications supprimées : ${notifications.affectedRows ?? 0}, appareils inactifs supprimés : ${devices.affectedRows ?? 0}`,
    );
  }

  // ------------------------------------------------------------ privé

  /** Fichiers enregistrés en base mais rattachés à aucun contenu, plus vieux que le délai de grâce. */
  private async deleteOrphanRecords(): Promise<number> {
    const cutoff = new Date(Date.now() - this.graceMs);
    const unreferenced = ALL_USAGES.map(
      ({ table, column }) => `NOT EXISTS (SELECT 1 FROM \`${table}\` WHERE \`${column}\` = m.id)`,
    ).join(' AND ');

    const rows: Array<{ id: number; storage_key: string }> = await this.dataSource.query(
      `SELECT m.id, m.storage_key FROM media_files m WHERE m.created_at < ? AND ${unreferenced}`,
      [cutoff],
    );

    let deleted = 0;
    for (const row of rows) {
      try {
        await this.mediaFiles.delete({ id: row.id });
        await this.storage.delete(row.storage_key);
        deleted++;
      } catch (error) {
        this.logger.warn(`Fichier #${row.id} non supprimé : ${(error as Error).message}`);
      }
    }
    return deleted;
  }

  /** Fichiers présents sur le disque mais absents de la base (ex. arrêt brutal pendant un envoi). */
  private async deleteStrayFiles(): Promise<number> {
    const cutoff = Date.now() - this.graceMs;
    const known = new Set(
      (
        (await this.dataSource.query('SELECT storage_key FROM media_files')) as Array<{
          storage_key: string;
        }>
      ).map((row) => row.storage_key),
    );

    let deleted = 0;
    for (const file of await this.storage.listFiles()) {
      if (known.has(file.key) || !STORED_KEY.test(file.key)) continue;
      if (file.modifiedAt.getTime() >= cutoff) continue;
      await this.storage.delete(file.key);
      deleted++;
    }
    return deleted;
  }

  private async deleteStaleTempFiles(): Promise<number> {
    let names: string[];
    try {
      names = await readdir(UPLOAD_TMP_DIR);
    } catch {
      return 0;
    }

    let deleted = 0;
    for (const name of names) {
      const path = join(UPLOAD_TMP_DIR, name);
      try {
        const info = await stat(path);
        if (info.isFile() && Date.now() - info.mtimeMs > TMP_MAX_AGE_MS) {
          await rm(path, { force: true });
          deleted++;
        }
      } catch {
        // fichier disparu entre-temps : rien à faire
      }
    }
    return deleted;
  }

  private async safely(label: string, task: () => Promise<unknown>): Promise<void> {
    try {
      await task();
    } catch (error) {
      this.logger.error(`Échec du ${label}`, error as Error);
    }
  }
}
