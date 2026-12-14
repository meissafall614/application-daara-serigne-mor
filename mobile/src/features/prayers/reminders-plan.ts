import type { PrayerName, PrayerScheduleItem } from '@/types/api';
import { dakarClock } from '@/utils/dakar-time';

export const REMINDER_HORIZON_DAYS = 7;
/** iOS limite à 64 notifications programmées ; une marge est gardée pour les rappels d'événements. */
export const REMINDER_CAP = 40;

export interface PrayerReminderPlanItem {
  id: string;
  fireAt: Date;
  prayer: PrayerName;
  time: string;
}

function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/**
 * Rappels à programmer : pour chaque jour des 7 prochains couvert par un calendrier publié,
 * chaque prière moins le délai choisi. Dakar est à UTC+0 toute l'année : l'heure du calendrier
 * est donc une heure UTC. Rien n'est programmé hors des périodes publiées.
 */
export function buildPrayerReminderPlan(
  schedules: Array<Pick<PrayerScheduleItem, 'startDate' | 'endDate' | 'times'>>,
  minutes: number,
  now: Date,
  horizonDays = REMINDER_HORIZON_DAYS,
  cap = REMINDER_CAP,
): PrayerReminderPlanItem[] {
  if (minutes <= 0) return [];

  const today = dakarClock(now).date;
  const plan: PrayerReminderPlanItem[] = [];

  for (let offset = 0; offset < horizonDays; offset++) {
    const date = addDays(today, offset);
    const schedule = schedules.find((s) => s.startDate <= date && date <= s.endDate);
    if (!schedule) continue;

    for (const { prayer, time } of schedule.times) {
      const fireAt = new Date(Date.parse(`${date}T${time}:00Z`) - minutes * 60_000);
      if (fireAt.getTime() <= now.getTime() + 30_000) continue;
      plan.push({ id: `prayer-${date}-${prayer}`, fireAt, prayer, time });
    }
  }

  return plan.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime()).slice(0, cap);
}
