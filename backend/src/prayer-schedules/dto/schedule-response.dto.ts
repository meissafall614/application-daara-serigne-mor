import { PrayerSchedule } from '../entities/prayer-schedule.entity.js';
import { PRAYER_ORDER } from '../enums/prayer-name.enum.js';

export function toScheduleResponse(s: PrayerSchedule, today: string) {
  const byPrayer = new Map((s.times ?? []).map((t) => [t.prayer, t.time]));
  return {
    id: s.id,
    title: s.title,
    startDate: s.startDate,
    endDate: s.endDate,
    isCurrent: s.startDate <= today && today <= s.endDate,
    publishedAt: s.publishedAt,
    // Toujours dans l'ordre de la journée, au format HH:mm
    times: PRAYER_ORDER.filter((p) => byPrayer.has(p)).map((prayer) => ({
      prayer,
      time: byPrayer.get(prayer)!.slice(0, 5),
    })),
  };
}

export function toStaffSchedule(s: PrayerSchedule, today: string) {
  return {
    ...toScheduleResponse(s, today),
    status: s.status,
    createdById: s.createdById,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}
