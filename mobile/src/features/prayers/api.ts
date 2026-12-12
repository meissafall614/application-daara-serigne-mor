import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import { ApiError } from '@/services/http';
import type { PrayerScheduleItem } from '@/types/api';

/** Calendrier en vigueur aujourd'hui, ou null s'il n'y en a pas (404). */
export function useCurrentSchedule() {
  return useQuery({
    queryKey: ['home', 'prayers', 'current'],
    queryFn: async (): Promise<PrayerScheduleItem | null> => {
      try {
        return await apiFetch<PrayerScheduleItem>('/prayer-schedules/current');
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    staleTime: 5 * 60_000,
  });
}
