import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { createReadStream, ReadStream } from 'node:fs';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.get<string>('UPLOADS_DIR', './uploads'));
  }

  async onModuleInit() {
    await mkdir(this.root, { recursive: true });
  }

  /** Enregistre le fichier et retourne sa clé (AAAA/MM/uuid.ext). Le nom client n'est jamais utilisé. */
  async save(buffer: Buffer, ext: string): Promise<string> {
    const now = new Date();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const key = `${now.getUTCFullYear()}/${month}/${randomUUID()}.${ext}`;
    const full = this.resolveKey(key);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, buffer, { flag: 'wx' });
    return key;
  }

  createReadStream(key: string): ReadStream {
    return createReadStream(this.resolveKey(key));
  }

  async exists(key: string): Promise<boolean> {
    try {
      return (await stat(this.resolveKey(key))).isFile();
    } catch {
      return false;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolveKey(key), { force: true });
  }

  /** Empêche toute sortie du dossier d'uploads (path traversal). */
  private resolveKey(key: string): string {
    const full = resolve(this.root, key);
    if (!full.startsWith(this.root + sep)) throw new Error('Chemin de fichier invalide');
    return full;
  }
}
