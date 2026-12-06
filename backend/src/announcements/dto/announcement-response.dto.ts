import { Announcement } from '../entities/announcement.entity.js';

export function toPublicAnnouncement(a: Announcement) {
  return {
    id: a.id,
    title: a.title,
    body: a.body,
    isPinned: a.isPinned,
    publishedAt: a.publishedAt,
    expiresAt: a.expiresAt,
  };
}

export function toStaffAnnouncement(a: Announcement, now: Date = new Date()) {
  return {
    ...toPublicAnnouncement(a),
    status: a.status,
    isExpired: !!a.expiresAt && a.expiresAt <= now,
    createdById: a.createdById,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}
