import { Brochure } from '../entities/brochure.entity.js';

/** Les URLs sont relatives à la racine de l'API (ex. EXPO_PUBLIC_API_URL + fileUrl). */
export function toPublicBrochure(b: Brochure) {
  return {
    id: b.id,
    title: b.title,
    description: b.description,
    language: b.language,
    pageCount: b.pageCount,
    publishedAt: b.publishedAt,
    downloadCount: b.downloadCount,
    category: b.category
      ? { id: b.category.id, slug: b.category.slug, name: b.category.name }
      : null,
    coverUrl: b.coverId ? `/files/${b.coverId}` : null,
    fileUrl: `/files/${b.fileId}`,
    downloadUrl: `/brochures/${b.id}/download`,
  };
}

export function toStaffBrochure(b: Brochure) {
  return {
    ...toPublicBrochure(b),
    status: b.status,
    fileId: b.fileId,
    coverId: b.coverId,
    createdById: b.createdById,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  };
}
