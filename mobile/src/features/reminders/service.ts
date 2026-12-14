import * as Notifications from 'expo-notifications';
import type { TFunction } from 'i18next';
import { Platform } from 'react-native';
import type { EventItem } from '@/types/api';
import { formatTime } from '@/utils/format';
import { localize } from '@/utils/localize';
import { EventReminder, useRemindersStore } from './store';

export class ReminderError extends Error {
  constructor(public readonly code: 'too-late') {
    super(code);
  }
}

/** À appeler une fois au démarrage : affichage au premier plan et canal Android. */
export async function setupNotifications(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Daara Serigne Mor Diop',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#14583E',
    });
  }
}

export async function ensureNotificationPermission(): Promise<'granted' | 'denied'> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return 'granted';
  if (!current.canAskAgain) return 'denied';
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted ? 'granted' : 'denied';
}

export async function cancelEventReminder(eventId: number): Promise<void> {
  const store = useRemindersStore.getState();
  const existing = store.items[eventId];
  if (!existing) return;
  await Notifications.cancelScheduledNotificationAsync(existing.notificationId).catch(() => {});
  store.remove(eventId);
}

export async function scheduleEventReminder(
  event: EventItem,
  offsetMinutes: number,
  language: string,
  t: TFunction,
): Promise<EventReminder> {
  const startsAt = new Date(event.startsAt);
  const fireAt = new Date(startsAt.getTime() - offsetMinutes * 60_000);
  if (fireAt.getTime() <= Date.now() + 30_000) throw new ReminderError('too-late');

  await cancelEventReminder(event.id); // un seul rappel par événement

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: t('eventDetail.notificationTitle'),
      body: `${localize(event.title, language)} · ${formatTime(startsAt, language)} · ${event.locationName}`,
      data: { screen: 'event', id: event.id },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
      channelId: 'default',
    },
  });

  const reminder: EventReminder = {
    eventId: event.id,
    notificationId,
    offsetMinutes,
    fireAt: fireAt.toISOString(),
    startsAt: event.startsAt,
  };
  useRemindersStore.getState().save(reminder);
  return reminder;
}

/** Oublie les rappels déjà envoyés. */
export function pruneExpiredReminders(): void {
  const { items, remove } = useRemindersStore.getState();
  const limit = Date.now() - 60_000;
  Object.values(items)
    .filter((reminder) => new Date(reminder.fireAt).getTime() < limit)
    .forEach((reminder) => remove(reminder.eventId));
}
