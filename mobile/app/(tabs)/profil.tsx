import { useTranslation } from 'react-i18next';
import { AppText } from '@/components/ui/AppText';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';
import { colors } from '@/theme';

export default function ProfileScreen() {
  const { t } = useTranslation();
  return (
    <PlaceholderScreen title={t('tabs.profile')} icon="person-outline">
      <AppText weight="semibold" color={colors.primary}>
        {t('profile.language')}
      </AppText>
      <LanguageSwitcher />
    </PlaceholderScreen>
  );
}
