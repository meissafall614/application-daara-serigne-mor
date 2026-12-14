import {
  InfiniteData,
  QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { InboxNotification, Paginated } from '@/types/api';
import { buildQuery } from '@/utils/query';

export const INBOX_KEY = ['notifications', 'inbox'] as const;
export const UNREAD_KEY = ['notifications', 'unread'] as const;

type InboxPages = InfiniteData<Paginated<InboxNotification>>;

const useAuthenticated = () => useAuthStore((state) => state.status === 'authenticated');

export function useInbox(unreadOnly: boolean) {
  const authenticated = useAuthenticated();
  return useInfiniteQuery({
    queryKey: [...INBOX_KEY, unreadOnly] as const,
    initialPageParam: 1,
    enabled: authenticated,
    queryFn: ({ pageParam }) =>
      apiFetch<Paginated<InboxNotification>>(
        `/notifications${buildQuery({
          page: pageParam,
          limit: 20,
          unreadOnly: unreadOnly ? 'true' : undefined,
        })}`,
      ),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useUnreadCount() {
  const authenticated = useAuthenticated();
  return useQuery({
    queryKey: UNREAD_KEY,
    queryFn: () => apiFetch<{ count: number }>('/notifications/unread-count'),
    select: (data) => data.count,
    enabled: authenticated,
    staleTime: 15_000,
    refetchInterval: 60_000,
  });
}

function patchInbox(queryClient: QueryClient, update: (item: InboxNotification) => InboxNotification) {
  queryClient.setQueriesData<InboxPages>({ queryKey: INBOX_KEY }, (data) =>
    data
      ? { ...data, pages: data.pages.map((page) => ({ ...page, items: page.items.map(update) })) }
      : data,
  );
}

/** À n'appeler que pour une notification non lue : l'interface est mise à jour immédiatement. */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch<void>(`/notifications/${id}/read`, { method: 'PATCH' }),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });
      patchInbox(queryClient, (item) =>
        item.id === id ? { ...item, isRead: true, readAt: new Date().toISOString() } : item,
      );
      queryClient.setQueryData<{ count: number }>(UNREAD_KEY, (old) =>
        old ? { count: Math.max(0, old.count - 1) } : old,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>('/notifications/read-all', { method: 'POST' }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });
      const now = new Date().toISOString();
      patchInbox(queryClient, (item) => (item.isRead ? item : { ...item, isRead: true, readAt: now }));
      queryClient.setQueryData<{ count: number }>(UNREAD_KEY, { count: 0 });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
