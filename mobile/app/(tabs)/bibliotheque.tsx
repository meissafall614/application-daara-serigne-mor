import { useTranslation } from 'react-i18next';
import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function LibraryScreen() {
  const { t } = useTranslation();
  return <PlaceholderScreen title={t('tabs.library')} icon="book-outline" />;
}
