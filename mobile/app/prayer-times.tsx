import { useTranslation } from 'react-i18next';
import { AppHeader } from '@/components/ui/AppHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function PrayerTimesScreen() {
  const { t } = useTranslation();
  return (
    <Screen>
      <AppHeader showBack title={t('home.quick.prayers')} />
      <EmptyState icon="time-outline" title={t('home.quick.prayers')} description={t('common.comingSoon')} />
    </Screen>
  );
}
