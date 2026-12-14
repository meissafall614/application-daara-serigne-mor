import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { UserPreferences } from '@/types/api';

const KEY = ['preferences'] as const;

export function usePreferences() {
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: KEY,
    queryFn: () => apiFetch<UserPreferences>('/me/preferences'),
    enabled: authenticated,
    staleTime: 60_000,
  });
}

/** Les interrupteurs répondent tout de suite ; la valeur est annulée si le serveur refuse. */
export function useUpdatePreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<UserPreferences>) =>
      apiFetch<UserPreferences>('/me/preferences', { method: 'PATCH', body: patch }),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<UserPreferences>(KEY);
      queryClient.setQueryData<UserPreferences>(KEY, (old) => (old ? { ...old, ...patch } : old));
      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) queryClient.setQueryData(KEY, context.previous);
    },
    onSuccess: (data) => queryClient.setQueryData(KEY, data),
  });
}
