import { InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { FavoriteEntry, FavoriteIds, Paginated, SavedType } from '@/types/api';

export const FAVORITE_IDS_KEY = ['favorites', 'ids'] as const;

export function useFavoriteIds() {
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: FAVORITE_IDS_KEY,
    queryFn: () => apiFetch<FavoriteIds>('/favorites/ids'),
    enabled: authenticated,
    staleTime: 60_000,
  });
}

export function useFavoriteList(type: SavedType) {
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  return useInfiniteQuery({
    queryKey: ['favorites', 'list', type] as const,
    initialPageParam: 1,
    enabled: authenticated,
    queryFn: ({ pageParam }) =>
      apiFetch<Paginated<FavoriteEntry>>(`/favorites?type=${type}&limit=20&page=${pageParam}`),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

/** Retire un favori : la ligne disparaît tout de suite, puis tout est resynchronisé. */
export function useRemoveFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, id }: { type: SavedType; id: number }) =>
      apiFetch<void>(`/favorites/${type}/${id}`, { method: 'DELETE' }),
    onMutate: async ({ type, id }) => {
      await queryClient.cancelQueries({ queryKey: ['favorites'] });
      queryClient.setQueryData<InfiniteData<Paginated<FavoriteEntry>>>(['favorites', 'list', type], (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                items: page.items.filter((entry) => entry.targetId !== id),
                total: Math.max(0, page.total - 1),
              })),
            }
          : data,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });
}
