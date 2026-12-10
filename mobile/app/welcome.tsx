import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/AppText';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { LinkText } from '@/components/ui/LinkText';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const completeWelcome = useAuthStore((state) => state.completeWelcome);

  const continueAsGuest = async () => {
    await completeWelcome();
    router.replace('/');
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.root}>
      <View style={styles.top}>
        <LanguageSwitcher />
      </View>

      <View style={styles.hero}>
        <BrandLogo size={120} />
        <AppText variant="display" weight="bold" color={colors.primary} style={styles.center}>
          {t('app.name')}
        </AppText>
        <AppText variant="subtitle" color={colors.primaryDark} style={styles.center}>
          {t('app.tagline')}
        </AppText>

        <View style={styles.ornament}>
          <View style={styles.line} />
          <View style={styles.diamond} />
          <View style={styles.line} />
        </View>

        <AppText color={colors.textSecondary} style={styles.center}>
          {t('welcome.subtitle')}
        </AppText>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title={t('welcome.signIn')} onPress={() => router.push('/login')} />
        <SecondaryButton title={t('welcome.createAccount')} onPress={() => router.push('/register')} />
        <View style={styles.guest}>
          <LinkText onPress={continueAsGuest}>{t('welcome.continueAsGuest')}</LinkText>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream, padding: spacing.lg },
  top: { alignItems: 'flex-end' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  center: { textAlign: 'center' },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.sm },
  line: { width: 56, height: 1, backgroundColor: colors.gold },
  diamond: { width: 8, height: 8, backgroundColor: colors.gold, transform: [{ rotate: '45deg' }] },
  actions: { gap: spacing.md },
  guest: { alignItems: 'center', paddingVertical: spacing.sm },
});
