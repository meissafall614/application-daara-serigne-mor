import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { Paginated, VideoItem } from '@/types/api';

export function useLatestVideos(limit: number) {
  return useQuery({
    queryKey: ['home', 'videos', limit] as const,
    queryFn: () => apiFetch<Paginated<VideoItem>>(`/videos?limit=${limit}`),
    select: (page) => page.items,
  });
}
