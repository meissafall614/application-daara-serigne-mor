import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  StreamableFile,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthUser } from '../auth/types/auth.types.js';
import { MediaFile } from './entities/media-file.entity.js';
import { MediaKind, MediaVisibility } from './enums/media.enums.js';
import { detectFileType, MAX_BYTES } from './file-type.js';
import { StorageService } from './storage.service.js';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(MediaFile) private readonly repo: Repository<MediaFile>,
    private readonly storage: StorageService,
  ) {}

  async upload(actor: AuthUser, file?: Express.Multer.File): Promise<MediaFile> {
    if (!file) throw new BadRequestException('Aucun fichier reçu (champ « file » attendu)');

    const detected = detectFileType(file.buffer);
    if (!detected) {
      throw new UnsupportedMediaTypeException(
        'Type de fichier non autorisé (PDF, JPEG, PNG ou WebP uniquement)',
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

    const storageKey = await this.storage.save(file.buffer, detected.ext);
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

  async stream(
    media: MediaFile,
    mode: 'inline' | 'attachment',
    downloadName?: string,
  ): Promise<StreamableFile> {
    if (!(await this.storage.exists(media.storageKey))) {
      throw new NotFoundException('Fichier introuvable');
    }
    const name = encodeURIComponent(downloadName ?? media.originalName).replace(
      /['()*]/g,
      (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase(),
    );
    return new StreamableFile(this.storage.createReadStream(media.storageKey), {
      type: media.mimeType,
      length: media.sizeBytes,
      disposition: `${mode}; filename*=UTF-8''${name}`,
    });
  }
}
