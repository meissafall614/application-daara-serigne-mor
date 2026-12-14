import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Minutes avant chaque prière ; 0 = aucun rappel. */
export const REMINDER_CHOICES = [0, 5, 10, 15, 30] as const;

interface PrayerReminderState {
  minutes: number;
  setMinutes: (minutes: number) => void;
}

/** Propre à ce téléphone : les rappels sont des notifications locales. */
export const usePrayerReminderStore = create<PrayerReminderState>()(
  persist(
    (set) => ({
      minutes: 0,
      setMinutes: (minutes) => set({ minutes }),
    }),
    { name: 'prayer-reminders.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
