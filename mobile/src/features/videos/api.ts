import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import type { CategoryItem, Paginated, VideoItem } from '@/types/api';
import { buildQuery } from '@/utils/query';

export const VIDEOS_PAGE_SIZE = 20;

export interface VideoFilters {
  search: string;
  categoryId: number | null;
}

export function useVideoList(filters: VideoFilters) {
  return useInfiniteQuery({
    queryKey: ['videos', 'list', filters] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      apiFetch<Paginated<VideoItem>>(
        `/videos${buildQuery({
          page: pageParam,
          limit: VIDEOS_PAGE_SIZE,
          search: filters.search,
          categoryId: filters.categoryId,
        })}`,
      ),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useVideo(id: number) {
  return useQuery({
    queryKey: ['videos', 'detail', id] as const,
    queryFn: () => apiFetch<VideoItem>(`/videos/${id}`),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useVideoCategories() {
  return useQuery({
    queryKey: ['categories', 'video'] as const,
    queryFn: () => apiFetch<CategoryItem[]>('/categories?type=video'),
    staleTime: 10 * 60_000,
  });
}

export function useLatestVideos(limit: number) {
  return useQuery({
    queryKey: ['home', 'videos', limit] as const,
    queryFn: () => apiFetch<Paginated<VideoItem>>(`/videos?limit=${limit}`),
    select: (page) => page.items,
  });
}
