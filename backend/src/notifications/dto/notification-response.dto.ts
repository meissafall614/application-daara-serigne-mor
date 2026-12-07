import { AppNotification } from '../entities/app-notification.entity.js';

export function toStaffNotification(n: AppNotification) {
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    body: n.body,
    audience: n.audience,
    targetRoleId: n.targetRoleId,
    targetUserId: n.targetUserId,
    payload: n.payload,
    pushRecipients: n.pushRecipients,
    pushFailures: n.pushFailures,
    sentAt: n.sentAt,
    createdById: n.createdById,
    createdAt: n.createdAt,
  };
}
