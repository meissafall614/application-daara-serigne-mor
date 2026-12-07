import type { LocalizedText } from '../common/types/localized-text.js';
import { DeepLinkPayload, NotificationType } from './enums/notification.enums.js';

export type ContentNotificationKind =
  | 'brochure'
  | 'video'
  | 'event'
  | 'announcement'
  | 'prayer_schedule'
  | 'event_cancelled';

export interface BuiltNotification {
  type: NotificationType;
  title: LocalizedText;
  body: LocalizedText;
  payload: DeepLinkPayload & { id: number };
}

const HEADINGS: Record<ContentNotificationKind, LocalizedText> = {
  brochure: { fr: 'Nouvelle brochure', ar: 'كتيب جديد' },
  video: { fr: 'Nouvelle vidéo', ar: 'فيديو جديد' },
  event: { fr: 'Nouvel événement', ar: 'حدث جديد' },
  announcement: { fr: 'Nouvelle annonce', ar: 'إعلان جديد' },
  prayer_schedule: { fr: 'Horaires de prières', ar: 'مواقيت الصلاة' },
  event_cancelled: { fr: 'Événement annulé', ar: 'تم إلغاء الحدث' },
};

const META: Record<
  ContentNotificationKind,
  Pick<BuiltNotification, 'type'> & { screen: DeepLinkPayload['screen'] }
> = {
  brochure: { type: NotificationType.BROCHURE, screen: 'brochure' },
  video: { type: NotificationType.VIDEO, screen: 'video' },
  event: { type: NotificationType.EVENT, screen: 'event' },
  announcement: { type: NotificationType.ANNOUNCEMENT, screen: 'announcement' },
  prayer_schedule: { type: NotificationType.PRAYER_SCHEDULE, screen: 'prayer-times' },
  event_cancelled: { type: NotificationType.EVENT_UPDATE, screen: 'event' },
};

/** Le corps reprend le titre du contenu, dans chaque langue disponible. */
export function buildContentNotification(
  kind: ContentNotificationKind,
  id: number,
  contentTitle: LocalizedText,
): BuiltNotification {
  const body: LocalizedText = { fr: contentTitle.fr };
  if (contentTitle.ar) body.ar = contentTitle.ar;
  if (contentTitle.wo) body.wo = contentTitle.wo;

  return {
    type: META[kind].type,
    title: { ...HEADINGS[kind] },
    body,
    payload: { screen: META[kind].screen, id },
  };
}
