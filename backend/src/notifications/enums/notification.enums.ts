export enum NotificationType {
  BROCHURE = 'brochure',
  PRAYER_SCHEDULE = 'prayer_schedule',
  VIDEO = 'video',
  EVENT = 'event',
  ANNOUNCEMENT = 'announcement',
  EVENT_UPDATE = 'event_update',
}

export enum NotificationAudience {
  ALL = 'all', // tous les appareils, visiteurs compris
  MEMBERS = 'members', // appareils liés à un compte
  ROLE = 'role',
  USER = 'user',
}

export enum DevicePlatform {
  ANDROID = 'android',
  IOS = 'ios',
}

/** Écrans de l'application mobile pouvant être ouverts depuis une notification. */
export const DEEP_LINK_SCREENS = ['brochure', 'video', 'event', 'announcement', 'prayer-times'] as const;
export type DeepLinkScreen = (typeof DEEP_LINK_SCREENS)[number];

export interface DeepLinkPayload {
  screen: DeepLinkScreen;
  id?: number;
}
