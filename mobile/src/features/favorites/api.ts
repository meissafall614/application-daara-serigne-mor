import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { FavoriteIds } from '@/types/api';

type FavoriteType = 'brochure' | 'video' | 'event';

const IDS_KEY = ['favorites', 'ids'] as const;
const EMPTY: FavoriteIds = { brochure: [], video: [], event: [] };

/** Favoris d'un type : mise à jour immédiate de l'interface, annulée en cas d'échec. */
export function useFavorites(type: FavoriteType) {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const authenticated = useAuthStore((state) => state.status === 'authenticated');

  const ids = useQuery({
    queryKey: IDS_KEY,
    queryFn: () => apiFetch<FavoriteIds>('/favorites/ids'),
    enabled: authenticated,
    staleTime: 60_000,
  });

  const mutation = useMutation({
    mutationFn: ({ id, add }: { id: number; add: boolean }) =>
      add
        ? apiFetch('/favorites', { method: 'POST', body: { type, targetId: id } })
        : apiFetch(`/favorites/${type}/${id}`, { method: 'DELETE' }),
    onMutate: async ({ id, add }) => {
      await queryClient.cancelQueries({ queryKey: IDS_KEY });
      const previous = queryClient.getQueryData<FavoriteIds>(IDS_KEY);
      queryClient.setQueryData<FavoriteIds>(IDS_KEY, (old) => {
        const base = old ?? EMPTY;
        return {
          ...base,
          [type]: add ? [...new Set([...base[type], id])] : base[type].filter((x) => x !== id),
        };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(IDS_KEY, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const favorites = useMemo(() => new Set(ids.data?.[type] ?? []), [ids.data, type]);
  const isFavorite = useCallback((id: number) => favorites.has(id), [favorites]);

  const toggle = useCallback(
    (id: number) => {
      if (!authenticated) {
        Alert.alert(t('brochure.loginToFavorite'), undefined, [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('welcome.signIn'), onPress: () => router.push('/login') },
        ]);
        return;
      }
      mutation.mutate({ id, add: !favorites.has(id) });
    },
    [authenticated, favorites, mutation, router, t],
  );

  return { isFavorite, toggle };
}

export const useBrochureFavorites = () => useFavorites('brochure');
