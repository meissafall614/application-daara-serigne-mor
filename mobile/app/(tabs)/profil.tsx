import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { LinkText } from '@/components/ui/LinkText';
import { Screen } from '@/components/ui/Screen';
import { useAuthStore } from '@/store/auth.store';
import { colors, radius, spacing } from '@/theme';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const signOut = useAuthStore((state) => state.signOut);

  const confirmSignOut = () =>
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('profile.logout'), style: 'destructive', onPress: () => void signOut() },
    ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {status === 'authenticated' && user ? (
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <AppText variant="display" weight="bold" color={colors.primary}>
                {user.fullName.trim().charAt(0).toUpperCase()}
              </AppText>
            </View>
            <AppText variant="title" weight="bold" color={colors.white}>
              {user.fullName}
            </AppText>
            <AppText color={colors.primaryLight}>{user.email}</AppText>
            <Chip label={t(`roles.${user.role}`)} tone="gold" />
          </View>
        ) : (
          <Card style={styles.visitor}>
            <Ionicons name="person-circle-outline" size={56} color={colors.gold} />
            <AppText variant="subtitle" weight="bold" color={colors.primaryDark}>
              {t('profile.visitorTitle')}
            </AppText>
            <AppText color={colors.textSecondary} style={styles.center}>
              {t('profile.visitorText')}
            </AppText>
            <View style={styles.buttons}>
              <PrimaryButton title={t('welcome.signIn')} onPress={() => router.push('/login')} />
              <SecondaryButton title={t('welcome.createAccount')} onPress={() => router.push('/register')} />
            </View>
          </Card>
        )}

        <View style={styles.section}>
          <AppText weight="semibold" color={colors.primary}>
            {t('profile.language')}
          </AppText>
          <LanguageSwitcher />
        </View>

        {status === 'authenticated' && (
          <SecondaryButton title={t('profile.logout')} onPress={confirmSignOut} />
        )}

        {__DEV__ && (
          <View style={styles.dev}>
            <LinkText onPress={() => router.push('/components-gallery')}>{t('profile.devGallery')}</LinkText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.lg },
  hero: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  visitor: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  center: { textAlign: 'center' },
  buttons: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.sm },
  section: { gap: spacing.sm },
  dev: { alignItems: 'center', paddingTop: spacing.md },
});
