import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import type { BrochureItem } from '@/types/api';
import { downloadBrochure, removeDownload } from './service';
import { useDownloadsStore } from './store';

export function useDownload(brochure: BrochureItem | undefined) {
  const { t } = useTranslation();
  const entry = useDownloadsStore((state) => (brochure ? state.items[brochure.id] : undefined));
  const downloading = useDownloadsStore((state) => (brochure ? !!state.pending[brochure.id] : false));
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async () => {
    if (!brochure) return;
    setError(null);
    try {
      await downloadBrochure(brochure);
    } catch {
      setError(t('brochure.downloadFailed'));
    }
  }, [brochure, t]);

  const remove = useCallback(() => {
    if (!brochure) return;
    Alert.alert(t('brochure.removeTitle'), t('brochure.removeMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => removeDownload(brochure.id) },
    ]);
  }, [brochure, t]);

  return { entry, isDownloaded: !!entry, downloading, error, start, remove };
}
