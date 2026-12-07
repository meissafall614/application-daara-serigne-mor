import type { LocalizedText } from '../types/localized-text.js';

export const CONTENT_PUBLISHED = 'content.published';
export const CONTENT_EVENT_CANCELLED = 'content.event-cancelled';

export type PublishedContentType =
  | 'brochure'
  | 'video'
  | 'event'
  | 'announcement'
  | 'prayer_schedule';

export interface ContentPublishedEvent {
  type: PublishedContentType;
  id: number;
  title: LocalizedText;
}
