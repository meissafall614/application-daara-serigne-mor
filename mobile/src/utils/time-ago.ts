import type { TFunction } from 'i18next';
import { formatDate } from './format';

/** « À l'instant », « Il y a 5 min », « Il y a 3 h », « Hier », puis la date. */
export function formatTimeAgo(iso: string, t: TFunction, language: string, now: Date = new Date()): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000);

  if (minutes < 1) return t('time.now');
  if (minutes < 60) return t('time.minutes', { count: minutes });

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('time.hours', { count: hours });
  if (hours < 48) return t('time.yesterday');

  return formatDate(iso, language);
}
