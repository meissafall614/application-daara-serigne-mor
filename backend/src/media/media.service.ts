import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  StreamableFile,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Response } from 'express';
import { open, rm } from 'node:fs/promises';
import { DataSource, Repository } from 'typeorm';
import type { AuthUser } from '../auth/types/auth.types.js';
import { MediaFile } from './entities/media-file.entity.js';
import { MediaKind, MediaVisibility } from './enums/media.enums.js';
import { detectFileType, HEAD_BYTES, MAX_BYTES } from './file-type.js';
import { PUBLISHED_USAGES } from './media-usage.js';
import { parseRange } from './range.js';
import { StorageService } from './storage.service.js';

async function readHead(path: string): Promise<Buffer> {
  const handle = await open(path, 'r');
  try {
    const buffer = Buffer.alloc(HEAD_BYTES);
    const { bytesRead } = await handle.read(buffer, 0, HEAD_BYTES, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(MediaFile) private readonly repo: Repository<MediaFile>,
    private readonly storage: StorageService,
    private readonly dataSource: DataSource,
  ) {}

  /** `file` est un fichier temporaire écrit sur disque par Multer. */
  async upload(actor: AuthUser, file?: Express.Multer.File): Promise<MediaFile> {
    if (!file) throw new BadRequestException('Aucun fichier reçu (champ « file » attendu)');

    try {
      const detected = detectFileType(await readHead(file.path));
      if (!detected) {
        throw new UnsupportedMediaTypeException(
          'Type de fichier non autorisé (PDF, JPEG, PNG, WebP, MP4 ou WebM uniquement)',
        );
      }

      const max = MAX_BYTES[detected.kind];
      if (file.size > max) {
        throw new PayloadTooLargeException(
          `Fichier trop volumineux (maximum ${Math.round(max / 1024 / 1024)} Mo pour ce type)`,
        );
      }

      // Multer décode le nom en latin1 : on le remet en UTF-8 (accents, arabe).
      const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 255);

      const storageKey = await this.storage.saveFromPath(file.path, detected.ext);
      try {
        return await this.repo.save(
          this.repo.create({
            storageKey,
            originalName,
            mimeType: detected.mime,
            sizeBytes: file.size,
            kind: detected.kind,
            visibility: MediaVisibility.PRIVATE,
            uploadedById: actor.id,
          }),
        );
      } catch (error) {
        await this.storage.delete(storageKey);
        throw error;
      }
    } finally {
      await rm(file.path, { force: true }); // sans effet si le fichier a été déplacé
    }
  }

  async getOrFail(id: number): Promise<MediaFile> {
    const media = await this.repo.findOneBy({ id });
    if (!media) throw new NotFoundException('Fichier introuvable');
    return media;
  }

  /** Les fichiers privés sont présentés comme inexistants aux visiteurs. */
  async getPublicOrFail(id: number): Promise<MediaFile> {
    const media = await this.getOrFail(id);
    if (media.visibility !== MediaVisibility.PUBLIC) throw new NotFoundException('Fichier introuvable');
    return media;
  }

  async assertKind(id: number, kind: MediaKind): Promise<MediaFile> {
    const media = await this.repo.findOneBy({ id });
    if (!media || media.kind !== kind) {
      throw new BadRequestException(`Fichier invalide : un fichier de type « ${kind} » est attendu`);
    }
    return media;
  }

  async setVisibility(id: number, visibility: MediaVisibility): Promise<void> {
    await this.repo.update({ id }, { visibility });
  }

  /**
   * Recalcule la visibilité à partir des données réelles : un fichier est public
   * si et seulement si un contenu publié le référence (voir media-usage.ts).
   */
  async refreshVisibility(ids: Array<number | null | undefined>): Promise<void> {
    for (const id of new Set(ids.filter((v): v is number => !!v))) {
      const used = await this.isUsedByPublished(id);
      await this.setVisibility(id, used ? MediaVisibility.PUBLIC : MediaVisibility.PRIVATE);
    }
  }

  /** Téléchargement complet (pièce jointe). */
  async stream(
    media: MediaFile,
    mode: 'inline' | 'attachment',
    downloadName?: string,
  ): Promise<StreamableFile> {
    if (!(await this.storage.exists(media.storageKey))) {
      throw new NotFoundException('Fichier introuvable');
    }
    return new StreamableFile(this.storage.createReadStream(media.storageKey), {
      type: media.mimeType,
      length: media.sizeBytes,
      disposition: this.disposition(mode, downloadName ?? media.originalName),
    });
  }

  /** Lecture en ligne avec prise en charge de l'en-tête Range (vidéos, gros PDF). */
  async streamInline(
    media: MediaFile,
    rangeHeader: string | undefined,
    res: Response,
  ): Promise<StreamableFile> {
    if (!(await this.storage.exists(media.storageKey))) {
      throw new NotFoundException('Fichier introuvable');
    }

    const total = media.sizeBytes;
    const disposition = this.disposition('inline', media.originalName);
    res.setHeader('Accept-Ranges', 'bytes');

    const range = rangeHeader ? parseRange(rangeHeader, total) : 'ignore';

    if (range === 'unsatisfiable') {
      res.setHeader('Content-Range', `bytes */${total}`);
      throw new HttpException('Plage demandée non satisfaisable', 416);
    }
    if (range === 'ignore') {
      return new StreamableFile(this.storage.createReadStream(media.storageKey), {
        type: media.mimeType,
        length: total,
        disposition,
      });
    }

    res.status(206);
    res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${total}`);
    return new StreamableFile(this.storage.createReadStream(media.storageKey, range), {
      type: media.mimeType,
      length: range.end - range.start + 1,
      disposition,
    });
  }

  // ------------------------------------------------------------ privé

  private disposition(mode: 'inline' | 'attachment', name: string): string {
    const encoded = encodeURIComponent(name).replace(
      /['()*]/g,
      (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase(),
    );
    return `${mode}; filename*=UTF-8''${encoded}`;
  }

  private async isUsedByPublished(mediaId: number): Promise<boolean> {
    const selects = PUBLISHED_USAGES.map(
      ({ table, column }) =>
        `SELECT 1 FROM \`${table}\` WHERE \`${column}\` = ? AND status = 'published' AND deleted_at IS NULL`,
    );
    const rows: unknown[] = await this.dataSource.query(
      `SELECT 1 AS used FROM (${selects.join(' UNION ALL ')}) AS usages LIMIT 1`,
      PUBLISHED_USAGES.map(() => mediaId),
    );
    return rows.length > 0;
  }
}
