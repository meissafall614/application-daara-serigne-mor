import { NotificationType as T } from './enums/notification.enums.js';

/** Colonnes de `user_preferences` (jamais issues d'une saisie : sûres à insérer dans le SQL). */
export const PREFERENCE_COLUMN: Record<T, string> = {
  [T.BROCHURE]: 'notify_brochures',
  [T.VIDEO]: 'notify_videos',
  [T.EVENT]: 'notify_events',
  [T.EVENT_UPDATE]: 'notify_events',
  [T.ANNOUNCEMENT]: 'notify_announcements',
  [T.PRAYER_SCHEDULE]: 'notify_prayers',
};
