import * as Notifications from 'expo-notifications';
import i18n from '@/i18n';
import { apiFetch } from '@/services/api';
import { ApiError } from '@/services/http';
import type { Paginated, PrayerScheduleItem } from '@/types/api';
import { buildPrayerReminderPlan } from './reminders-plan';

const PREFIX = 'prayer-';

// Une seule synchronisation à la fois : évite qu'une annulation efface la programmation d'une autre
let queue: Promise<unknown> = Promise.resolve();

async function fetchSchedules(): Promise<PrayerScheduleItem[]> {
  const [current, upcoming] = await Promise.all([
    apiFetch<PrayerScheduleItem>('/prayer-schedules/current').catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }),
    apiFetch<Paginated<PrayerScheduleItem>>('/prayer-schedules?scope=upcoming&limit=10'),
  ]);
  return [...(current ? [current] : []), ...upcoming.items];
}

async function run(minutes: number): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const ours = scheduled.filter((notification) => notification.identifier.startsWith(PREFIX));
  const cancelAll = () =>
    Promise.all(ours.map((notification) => Notifications.cancelScheduledNotificationAsync(notification.identifier)));

  if (minutes <= 0) {
    await cancelAll();
    return;
  }

  if (!(await Notifications.getPermissionsAsync()).granted) return;

  // Hors connexion, on garde les rappels déjà programmés plutôt que de les perdre
  let schedules: PrayerScheduleItem[];
  try {
    schedules = await fetchSchedules();
  } catch {
    return;
  }

  const plan = buildPrayerReminderPlan(schedules, minutes, new Date());
  await cancelAll();

  for (const item of plan) {
    const prayer = i18n.t(`prayers.${item.prayer}`);
    await Notifications.scheduleNotificationAsync({
      identifier: item.id,
      content: {
        title: i18n.t('prayerReminders.title', { prayer, minutes }),
        body: i18n.t('prayerReminders.body', { prayer, time: item.time }),
        data: { screen: 'prayer-times' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.fireAt,
        channelId: 'default',
      },
    });
  }
}

/** Reprogramme les rappels de prières d'après les horaires officiels publiés. */
export function syncPrayerReminders(minutes: number): Promise<void> {
  const next = queue.then(() => run(minutes));
  queue = next.catch(() => {});
  return next;
}
