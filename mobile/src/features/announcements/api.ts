import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { AnnouncementItem, Paginated } from '@/types/api';

export function useAnnouncements(limit: number) {
  return useQuery({
    queryKey: ['home', 'announcements', limit] as const,
    queryFn: () => apiFetch<Paginated<AnnouncementItem>>(`/announcements?limit=${limit}`),
    select: (page) => page.items,
  });
}

export function useAnnouncementList() {
  return useInfiniteQuery({
    queryKey: ['announcements', 'list'] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiFetch<Paginated<AnnouncementItem>>(`/announcements?limit=20&page=${pageParam}`),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}
