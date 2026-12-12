import type { PrayerName, PrayerTimeItem } from '@/types/api';
import type { DakarClock } from '@/utils/dakar-time';

export interface NextPrayerInfo {
  next: { prayer: PrayerName; time: string; tomorrow: boolean } | null;
  minutesUntil: number | null;
  /** Prières déjà passées aujourd'hui. */
  passed: Set<PrayerName>;
  /** Le calendrier se termine aujourd'hui et toutes les prières sont passées. */
  scheduleEndsToday: boolean;
  /** Le calendrier affiché n'est plus en vigueur (jour suivant sa date de fin). */
  expired: boolean;
}

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/**
 * Prochaine prière d'après les horaires officiels publiés. Une fois la dernière prière passée,
 * la suivante est celle de demain seulement si le calendrier couvre encore demain : l'application
 * n'invente jamais d'horaire.
 */
export function computeNextPrayer(
  times: PrayerTimeItem[],
  endDate: string,
  clock: DakarClock,
): NextPrayerInfo {
  const none = (extra: Partial<NextPrayerInfo>): NextPrayerInfo => ({
    next: null,
    minutesUntil: null,
    passed: new Set(),
    scheduleEndsToday: false,
    expired: false,
    ...extra,
  });

  if (clock.date > endDate) return none({ expired: true });

  const sorted = [...times].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  if (!sorted.length) return none({ expired: true });

  const passed = new Set<PrayerName>(
    sorted.filter((item) => toMinutes(item.time) <= clock.minutes).map((item) => item.prayer),
  );

  const upcoming = sorted.find((item) => toMinutes(item.time) > clock.minutes);
  if (upcoming) {
    return {
      next: { prayer: upcoming.prayer, time: upcoming.time, tomorrow: false },
      minutesUntil: toMinutes(upcoming.time) - clock.minutes,
      passed,
      scheduleEndsToday: false,
      expired: false,
    };
  }

  if (clock.date >= endDate) return none({ passed, scheduleEndsToday: true });

  const first = sorted[0];
  return {
    next: { prayer: first.prayer, time: first.time, tomorrow: true },
    minutesUntil: 24 * 60 - clock.minutes + toMinutes(first.time),
    passed,
    scheduleEndsToday: false,
    expired: false,
  };
}
