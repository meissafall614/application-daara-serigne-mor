import type { TFunction } from 'i18next';

/** « dans 2 h 34 min » */
export function formatCountdown(minutes: number, t: TFunction): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  const time =
    hours > 0 && mins > 0
      ? t('prayers.countdownHM', { h: hours, m: mins })
      : hours > 0
        ? t('prayers.countdownH', { h: hours })
        : mins > 0
          ? t('prayers.countdownM', { m: mins })
          : t('prayers.lessThanMinute');

  return t('prayers.in', { time });
}
