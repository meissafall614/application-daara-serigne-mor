import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { BrochureItem } from '@/types/api';

export interface DownloadedBrochure {
  id: number;
  /** Copie des informations de la brochure : le détail s'affiche sans réseau. */
  brochure: BrochureItem;
  fileUri: string;
  coverUri: string | null;
  sizeBytes: number;
  downloadedAt: string;
}

interface DownloadsState {
  items: Record<number, DownloadedBrochure>;
  /** Téléchargements en cours (non persistés). */
  pending: Record<number, true>;
  save: (entry: DownloadedBrochure) => void;
  remove: (id: number) => void;
  setPending: (id: number, value: boolean) => void;
}

export const useDownloadsStore = create<DownloadsState>()(
  persist(
    (set) => ({
      items: {},
      pending: {},
      save: (entry) => set((state) => ({ items: { ...state.items, [entry.id]: entry } })),
      remove: (id) =>
        set((state) => {
          const { [id]: _removed, ...rest } = state.items;
          return { items: rest };
        }),
      setPending: (id, value) =>
        set((state) => {
          const pending = { ...state.pending };
          if (value) pending[id] = true;
          else delete pending[id];
          return { pending };
        }),
    }),
    {
      name: 'downloads.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

/** true quand la liste des téléchargements a été relue depuis le stockage. */
export function useDownloadsHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useDownloadsStore.persist.hasHydrated());

  useEffect(() => {
    const unsubscribe = useDownloadsStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useDownloadsStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  return hydrated;
}

/** Brochure avec la couverture locale, pour l'affichage hors connexion. */
export const toOfflineBrochure = (entry: DownloadedBrochure): BrochureItem => ({
  ...entry.brochure,
  coverUrl: entry.coverUri ?? entry.brochure.coverUrl,
});
