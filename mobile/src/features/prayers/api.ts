import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import { ApiError } from '@/services/http';
import type { Paginated, PrayerScheduleItem } from '@/types/api';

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

/** Calendriers publiés dont la période n'a pas encore commencé, du plus proche au plus lointain. */
export function useUpcomingSchedules() {
  return useQuery({
    queryKey: ['prayers', 'upcoming'],
    queryFn: () => apiFetch<Paginated<PrayerScheduleItem>>('/prayer-schedules?scope=upcoming&limit=10'),
    select: (page) => [...page.items].reverse(),
  });
}

/** Historique : calendriers dont la période est terminée, du plus récent au plus ancien. */
export function usePastSchedules() {
  return useInfiniteQuery({
    queryKey: ['prayers', 'past'],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiFetch<Paginated<PrayerScheduleItem>>(`/prayer-schedules?scope=past&limit=10&page=${pageParam}`),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}
