import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface EventReminder {
  eventId: number;
  /** Identifiant de la notification programmée sur le téléphone. */
  notificationId: string;
  offsetMinutes: number;
  /** Heure d'envoi du rappel (ISO). */
  fireAt: string;
  /** Début de l'événement au moment de la programmation (pour détecter un changement de date). */
  startsAt: string;
}

interface RemindersState {
  items: Record<number, EventReminder>;
  save: (reminder: EventReminder) => void;
  remove: (eventId: number) => void;
}

export const useRemindersStore = create<RemindersState>()(
  persist(
    (set) => ({
      items: {},
      save: (reminder) => set((state) => ({ items: { ...state.items, [reminder.eventId]: reminder } })),
      remove: (eventId) =>
        set((state) => {
          const { [eventId]: _removed, ...rest } = state.items;
          return { items: rest };
        }),
    }),
    { name: 'event-reminders.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
