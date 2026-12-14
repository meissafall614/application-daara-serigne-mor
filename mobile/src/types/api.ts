export interface LocalizedText {
  fr: string;
  ar?: string;
  wo?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export type UserRole = 'member' | 'editor' | 'admin';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  status: string;
  createdAt: string;
}

export interface AuthResponse extends TokenPair {
  user: AuthUser;
}

export interface CategoryRef {
  id: number;
  slug: string;
  name: LocalizedText;
}

export interface BrochureItem {
  id: number;
  title: string;
  description: string | null;
  language: 'fr' | 'ar';
  pageCount: number | null;
  publishedAt: string | null;
  downloadCount: number;
  category: CategoryRef | null;
  coverUrl: string | null;
  fileUrl: string;
  downloadUrl: string;
}

export interface VideoItem {
  id: number;
  title: string;
  description: string | null;
  language: 'fr' | 'ar' | 'wo';
  source: 'upload' | 'external';
  durationSeconds: number | null;
  publishedAt: string | null;
  category: CategoryRef | null;
  playbackUrl: string | null;
  provider: 'youtube' | 'vimeo' | 'facebook' | null;
  embedUrl: string | null;
  thumbnailUrl: string | null;
}

export type EventStatus = 'upcoming' | 'ongoing' | 'finished' | 'cancelled';

export interface EventItem {
  id: number;
  type: string;
  title: LocalizedText;
  description: LocalizedText | null;
  startsAt: string;
  endsAt: string | null;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  eventStatus: EventStatus;
  posterUrl: string | null;
}

export type PrayerName = 'fajar' | 'sobha' | 'tisbar' | 'takoussane' | 'timis' | 'gue';

export interface PrayerTimeItem {
  prayer: PrayerName;
  time: string; // HH:mm
}

export interface PrayerScheduleItem {
  id: number;
  title: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  publishedAt: string | null;
  times: PrayerTimeItem[];
}

export interface CategoryItem {
  id: number;
  type: 'brochure' | 'video';
  slug: string;
  name: LocalizedText;
  sortOrder: number;
  isActive: boolean;
}

export interface AnnouncementItem {
  id: number;
  title: LocalizedText;
  body: LocalizedText;
  isPinned: boolean;
  publishedAt: string | null;
  expiresAt: string | null;
}

export type FavoriteIds = Record<'brochure' | 'video' | 'event', number[]>;

export type BiographySectionType =
  | 'presentation'
  | 'biography'
  | 'journey'
  | 'teachings'
  | 'timeline'
  | 'gallery'
  | 'testimony';

export interface BiographySectionItem {
  id: number;
  type: BiographySectionType;
  title: LocalizedText;
  body: LocalizedText;
  year: number | null;
  sortOrder: number;
  imageUrl: string | null;
}

export type NotificationType =
  | 'brochure'
  | 'prayer_schedule'
  | 'video'
  | 'event'
  | 'announcement'
  | 'event_update';

export interface InboxNotification {
  id: number;
  type: NotificationType;
  title: LocalizedText;
  body: LocalizedText;
  payload: { screen: string; id?: number } | null;
  createdAt: string;
  isRead: boolean;
  readAt: string | null;
}

export interface UserPreferences {
  language: 'fr' | 'ar';
  notifyPrayers: boolean;
  prayerReminderMinutes: number;
  notifyBrochures: boolean;
  notifyVideos: boolean;
  notifyEvents: boolean;
  notifyAnnouncements: boolean;
}

export type SavedType = 'brochure' | 'video' | 'event';

export interface FavoriteEntry {
  type: SavedType;
  targetId: number;
  addedAt: string;
  /** false : le contenu a été dépublié depuis. */
  available: boolean;
  item: BrochureItem | VideoItem | EventItem | null;
}

export interface HistoryEntry {
  type: 'brochure' | 'video';
  targetId: number;
  viewedAt: string;
  available: boolean;
  item: BrochureItem | VideoItem | null;
}
