import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { EventItem, EventStatus, Paginated } from '@/types/api';

const fetchEvents = (status: EventStatus, limit: number, page = 1) =>
  apiFetch<Paginated<EventItem>>(`/events?status=${status}&limit=${limit}&page=${page}`);

/** Événements en cours puis à venir, pour l'accueil. */
export function useHomeEvents(limit = 3) {
  const ongoing = useQuery({
    queryKey: ['home', 'events', 'ongoing', limit] as const,
    queryFn: () => fetchEvents('ongoing', limit),
  });
  const upcoming = useQuery({
    queryKey: ['home', 'events', 'upcoming', limit] as const,
    queryFn: () => fetchEvents('upcoming', limit),
  });

  const hasData = ongoing.data !== undefined || upcoming.data !== undefined;
  const data = hasData
    ? [...(ongoing.data?.items ?? []), ...(upcoming.data?.items ?? [])].slice(0, limit)
    : undefined;

  return {
    data,
    isPending: !hasData && (ongoing.isPending || upcoming.isPending),
    isError: !hasData && (ongoing.isError || upcoming.isError),
    error: ongoing.error ?? upcoming.error,
    refetch: () => Promise.all([ongoing.refetch(), upcoming.refetch()]),
  };
}

/** Liste complète d'un statut : à venir et en cours du plus proche au plus lointain, les autres du plus récent. */
export function useEventList(status: EventStatus) {
  return useInfiniteQuery({
    queryKey: ['events', 'list', status] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchEvents(status, 20, pageParam),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useEvent(id: number) {
  return useQuery({
    queryKey: ['events', 'detail', id] as const,
    queryFn: () => apiFetch<EventItem>(`/events/${id}`),
    enabled: Number.isInteger(id) && id > 0,
  });
}
