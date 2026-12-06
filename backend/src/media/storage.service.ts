import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { constants as fsConstants, createReadStream, ReadStream } from 'node:fs';
import { copyFile, mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.get<string>('UPLOADS_DIR', './uploads'));
  }

  async onModuleInit() {
    await mkdir(this.root, { recursive: true });
  }

  /** Déplace un fichier temporaire dans le stockage et retourne sa clé (AAAA/MM/uuid.ext). */
  async saveFromPath(sourcePath: string, ext: string): Promise<string> {
    const now = new Date();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const key = `${now.getUTCFullYear()}/${month}/${randomUUID()}.${ext}`;
    const full = this.resolveKey(key);
    await mkdir(dirname(full), { recursive: true });

    try {
      await rename(sourcePath, full);
    } catch (error) {
      // Dossier temporaire sur un autre disque : copie puis suppression
      if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error;
      await copyFile(sourcePath, full, fsConstants.COPYFILE_EXCL);
      await rm(sourcePath, { force: true });
    }
    return key;
  }

  createReadStream(key: string, range?: { start: number; end: number }): ReadStream {
    return createReadStream(this.resolveKey(key), range);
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

  /** Liste tous les fichiers stockés (utilisé par le nettoyage des orphelins, partie B). */
  async listFiles(): Promise<Array<{ key: string; modifiedAt: Date }>> {
    const files: Array<{ key: string; modifiedAt: Date }> = [];
    const walk = async (dir: string): Promise<void> => {
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) await walk(full);
        else if (entry.isFile()) {
          files.push({
            key: relative(this.root, full).split(sep).join('/'),
            modifiedAt: (await stat(full)).mtime,
          });
        }
      }
    };
    await walk(this.root);
    return files;
  }

  /** Empêche toute sortie du dossier d'uploads (path traversal). */
  private resolveKey(key: string): string {
    const full = resolve(this.root, key);
    if (!full.startsWith(this.root + sep)) throw new Error('Chemin de fichier invalide');
    return full;
  }
}
