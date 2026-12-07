import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { toPublicBrochure } from '../brochures/dto/brochure-response.dto.js';
import { Brochure } from '../brochures/entities/brochure.entity.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import { toPublicEvent } from '../events/dto/event-response.dto.js';
import { CalendarEvent } from '../events/entities/calendar-event.entity.js';
import { toPublicVideo } from '../videos/dto/video-response.dto.js';
import { Video } from '../videos/entities/video.entity.js';
import { ContentType } from './content-type.enum.js';

export interface ContentRef {
  type: ContentType;
  id: number;
}

export const refKey = (type: ContentType, id: number): string => `${type}:${id}`;

/** Retrouve des contenus publiés à partir de références (type + id). */
@Injectable()
export class ContentResolver {
  constructor(
    @InjectRepository(Brochure) private readonly brochures: Repository<Brochure>,
    @InjectRepository(Video) private readonly videos: Repository<Video>,
    @InjectRepository(CalendarEvent) private readonly events: Repository<CalendarEvent>,
  ) {}

  existsPublished(type: ContentType, id: number): Promise<boolean> {
    const where = { id, status: PublicationStatus.PUBLISHED };
    switch (type) {
      case ContentType.BROCHURE:
        return this.brochures.exists({ where });
      case ContentType.VIDEO:
        return this.videos.exists({ where });
      case ContentType.EVENT:
        return this.events.exists({ where });
    }
  }

  /** Clé `type:id` → représentation publique. Les contenus non publiés sont absents. */
  async resolve(refs: ContentRef[]): Promise<Map<string, unknown>> {
    const ids = (type: ContentType) => refs.filter((r) => r.type === type).map((r) => r.id);
    const published = { status: PublicationStatus.PUBLISHED };
    const result = new Map<string, unknown>();

    const brochureIds = ids(ContentType.BROCHURE);
    if (brochureIds.length) {
      const rows = await this.brochures.find({
        where: { id: In(brochureIds), ...published },
        relations: { category: true },
      });
      rows.forEach((b) => result.set(refKey(ContentType.BROCHURE, b.id), toPublicBrochure(b)));
    }

    const videoIds = ids(ContentType.VIDEO);
    if (videoIds.length) {
      const rows = await this.videos.find({
        where: { id: In(videoIds), ...published },
        relations: { category: true },
      });
      rows.forEach((v) => result.set(refKey(ContentType.VIDEO, v.id), toPublicVideo(v)));
    }

    const eventIds = ids(ContentType.EVENT);
    if (eventIds.length) {
      const rows = await this.events.find({ where: { id: In(eventIds), ...published } });
      rows.forEach((e) => result.set(refKey(ContentType.EVENT, e.id), toPublicEvent(e)));
    }

    return result;
  }
}
