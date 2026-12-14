import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking } from 'react-native';
import type { EventItem } from '@/types/api';
import { availableOffsets, ReminderOffset } from './offsets';
import {
  cancelEventReminder,
  ensureNotificationPermission,
  pruneExpiredReminders,
  ReminderError,
  scheduleEventReminder,
} from './service';
import { useRemindersStore } from './store';

export function useEventReminder(event: EventItem | undefined) {
  const { t, i18n } = useTranslation();
  const reminder = useRemindersStore((state) => (event ? state.items[event.id] : undefined));
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [available, setAvailable] = useState<ReminderOffset[]>([]);

  useEffect(() => {
    pruneExpiredReminders();
  }, []);

  // La date de l'événement a changé depuis la programmation : on reprogramme, ou on supprime
  useEffect(() => {
    if (!event || !reminder || reminder.startsAt === event.startsAt) return;
    scheduleEventReminder(event, reminder.offsetMinutes, i18n.language, t).catch(() =>
      cancelEventReminder(event.id),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?.startsAt, reminder?.startsAt]);

  const openPicker = useCallback(() => {
    if (!event) return;
    const offsets = availableOffsets(new Date(event.startsAt));
    if (!offsets.length) {
      Alert.alert(t('eventDetail.reminderTooLate'));
      return;
    }
    setAvailable(offsets);
    setPickerOpen(true);
  }, [event, t]);

  const choose = useCallback(
    async (offsetMinutes: number) => {
      setPickerOpen(false);
      if (!event) return;

      setBusy(true);
      try {
        if ((await ensureNotificationPermission()) !== 'granted') {
          Alert.alert(t('eventDetail.permissionDeniedTitle'), t('eventDetail.permissionDeniedMessage'), [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('eventDetail.openSettings'), onPress: () => void Linking.openSettings() },
          ]);
          return;
        }
        await scheduleEventReminder(event, offsetMinutes, i18n.language, t);
      } catch (error) {
        Alert.alert(
          error instanceof ReminderError ? t('eventDetail.reminderTooLate') : t('eventDetail.reminderError'),
        );
      } finally {
        setBusy(false);
      }
    },
    [event, i18n.language, t],
  );

  const clear = useCallback(async () => {
    if (!event) return;
    setBusy(true);
    try {
      await cancelEventReminder(event.id);
    } finally {
      setBusy(false);
    }
  }, [event]);

  return {
    reminder,
    busy,
    pickerOpen,
    available,
    openPicker,
    closePicker: () => setPickerOpen(false),
    choose,
    clear,
  };
}
