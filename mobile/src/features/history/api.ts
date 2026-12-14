import { InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { HistoryEntry, Paginated } from '@/types/api';

export function useHistoryList() {
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  return useInfiniteQuery({
    queryKey: ['history', 'list'] as const,
    initialPageParam: 1,
    enabled: authenticated,
    queryFn: ({ pageParam }) => apiFetch<Paginated<HistoryEntry>>(`/history?limit=20&page=${pageParam}`),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useHistoryTotal() {
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: ['history', 'total'] as const,
    queryFn: () => apiFetch<Paginated<unknown>>('/history?limit=1'),
    select: (page) => page.total,
    enabled: authenticated,
    staleTime: 60_000,
  });
}

export function useRemoveHistoryEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ type, id }: { type: HistoryEntry['type']; id: number }) =>
      apiFetch<void>(`/history/${type}/${id}`, { method: 'DELETE' }),
    onMutate: async ({ type, id }) => {
      await queryClient.cancelQueries({ queryKey: ['history'] });
      queryClient.setQueryData<InfiniteData<Paginated<HistoryEntry>>>(['history', 'list'], (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                items: page.items.filter((entry) => !(entry.type === type && entry.targetId === id)),
              })),
            }
          : data,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['history'] }),
  });
}

export function useClearHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>('/history', { method: 'DELETE' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['history'] }),
  });
}
