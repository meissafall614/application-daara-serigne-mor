import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { EventItem, Paginated } from '@/types/api';

const fetchEvents = (status: 'upcoming' | 'ongoing', limit: number) =>
  apiFetch<Paginated<EventItem>>(`/events?status=${status}&limit=${limit}`);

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
