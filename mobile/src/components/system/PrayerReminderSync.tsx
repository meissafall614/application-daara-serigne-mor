import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';
import { syncPrayerReminders } from '@/features/prayers/reminders';
import { usePrayerReminderStore } from '@/features/prayers/reminders-store';
import { usePersistHydrated } from '@/hooks/usePersistHydrated';

/** Reprogramme les rappels de prières à l'ouverture, au retour dans l'application et à chaque réglage. */
export function PrayerReminderSync() {
  const { i18n } = useTranslation();
  const hydrated = usePersistHydrated(usePrayerReminderStore);
  const minutes = usePrayerReminderStore((state) => state.minutes);

  useEffect(() => {
    if (!hydrated) return;
    const sync = () => syncPrayerReminders(minutes).catch(() => {});
    void sync();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void sync();
    });
    return () => subscription.remove();
  }, [hydrated, minutes, i18n.language]);

  return null;
}
