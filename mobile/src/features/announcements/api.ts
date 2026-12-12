import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { AnnouncementItem, Paginated } from '@/types/api';

export function useAnnouncements(limit: number) {
  return useQuery({
    queryKey: ['home', 'announcements', limit] as const,
    queryFn: () => apiFetch<Paginated<AnnouncementItem>>(`/announcements?limit=${limit}`),
    select: (page) => page.items,
  });
}
