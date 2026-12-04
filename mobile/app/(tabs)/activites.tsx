import { useTranslation } from 'react-i18next';
import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function ActivitiesScreen() {
  const { t } = useTranslation();
  return <PlaceholderScreen title={t('tabs.activities')} icon="calendar-outline" />;
}
