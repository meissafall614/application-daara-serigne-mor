import { useDownloadsStore } from '@/features/downloads/store';
import { useFavoriteIds } from '@/features/favorites/queries';
import { useHistoryTotal } from '@/features/history/api';

export function useProfileStats() {
  const ids = useFavoriteIds();
  const history = useHistoryTotal();
  const downloads = useDownloadsStore((state) => Object.keys(state.items).length);

  const favorites = ids.data ? ids.data.brochure.length + ids.data.video.length + ids.data.event.length : null;
  return { favorites, history: history.data ?? null, downloads };
}
