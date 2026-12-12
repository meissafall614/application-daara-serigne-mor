import { useTranslation } from 'react-i18next';
import { AppHeader } from '@/components/ui/AppHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function VideosScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <AppHeader showBack title={t('home.quick.videos')} />
      <EmptyState icon="play-circle-outline" title={t('home.quick.videos')} description={t('common.comingSoon')} />
    </Screen>
  );
}
