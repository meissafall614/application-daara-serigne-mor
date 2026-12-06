import { Video } from '../entities/video.entity.js';
import { VideoSource } from '../enums/video-source.enum.js';
import { parseExternalVideoUrl } from '../video-url.js';

/**
 * `playbackUrl` : chemin relatif à l'API pour une vidéo hébergée (ex. /files/12),
 * URL absolue pour une vidéo externe. `embedUrl` est prêt pour une WebView (YouTube, Vimeo).
 */
export function toPublicVideo(v: Video) {
  const external =
    v.source === VideoSource.EXTERNAL && v.externalUrl ? parseExternalVideoUrl(v.externalUrl) : null;

  return {
    id: v.id,
    title: v.title,
    description: v.description,
    language: v.language,
    source: v.source,
    durationSeconds: v.durationSeconds,
    publishedAt: v.publishedAt,
    category: v.category
      ? { id: v.category.id, slug: v.category.slug, name: v.category.name }
      : null,
    playbackUrl: v.source === VideoSource.UPLOAD ? `/files/${v.fileId}` : v.externalUrl,
    provider: external?.provider ?? null,
    embedUrl: external?.embedUrl ?? null,
    thumbnailUrl: v.thumbnailId ? `/files/${v.thumbnailId}` : (external?.thumbnailUrl ?? null),
  };
}

export function toStaffVideo(v: Video) {
  return {
    ...toPublicVideo(v),
    status: v.status,
    fileId: v.fileId,
    thumbnailId: v.thumbnailId,
    externalUrl: v.externalUrl,
    createdById: v.createdById,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
}
