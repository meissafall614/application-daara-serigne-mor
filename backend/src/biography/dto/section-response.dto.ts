import { BiographySection } from '../entities/biography-section.entity.js';

export function toPublicSection(s: BiographySection) {
  return {
    id: s.id,
    type: s.sectionType,
    title: s.title,
    body: s.body,
    year: s.year,
    sortOrder: s.sortOrder,
    imageUrl: s.imageId ? `/files/${s.imageId}` : null,
  };
}

export function toStaffSection(s: BiographySection) {
  return {
    ...toPublicSection(s),
    status: s.status,
    imageId: s.imageId,
    createdById: s.createdById,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}
