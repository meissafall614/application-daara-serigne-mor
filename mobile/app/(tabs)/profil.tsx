import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SettingsRow, SettingsSection } from '@/components/settings/Settings';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { LinkText } from '@/components/ui/LinkText';
import { Screen } from '@/components/ui/Screen';
import { useConfirmSignOut } from '@/features/auth/useConfirmSignOut';
import { useUnreadCount } from '@/features/notifications/api';
import { useProfileStats } from '@/features/profile/stats';
import { useAuthStore } from '@/store/auth.store';
import { colors, radius, spacing } from '@/theme';

function StatTile({ value, label }: { value: number | null; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="title" weight="bold" color={colors.primaryDark}>
        {value ?? '–'}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

export default function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const stats = useProfileStats();
  const unread = useUnreadCount().data ?? 0;
  const confirmSignOut = useConfirmSignOut();

  const authenticated = status === 'authenticated' && !!user;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {authenticated ? (
          <>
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

            <Card style={styles.stats}>
              <StatTile value={stats.favorites} label={t('profile.stats.favorites')} />
              <View style={styles.statDivider} />
              <StatTile value={stats.history} label={t('profile.stats.history')} />
              <View style={styles.statDivider} />
              <StatTile value={stats.downloads} label={t('profile.stats.downloads')} />
            </Card>
          </>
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

        <SettingsSection>
          {authenticated && (
            <SettingsRow icon="heart-outline" label={t('profile.favorites')} onPress={() => router.push('/favorites')} />
          )}
          {authenticated && (
            <SettingsRow icon="time-outline" label={t('profile.history')} onPress={() => router.push('/history')} />
          )}
          <SettingsRow
            icon="cloud-download-outline"
            label={t('profile.downloads')}
            value={String(stats.downloads)}
            onPress={() => router.push('/downloads')}
          />
          {authenticated && (
            <SettingsRow
              icon="notifications-outline"
              label={t('profile.notifications')}
              badge={unread}
              onPress={() => router.push('/notifications')}
            />
          )}
        </SettingsSection>

        <SettingsSection>
          <SettingsRow icon="settings-outline" label={t('profile.settings')} onPress={() => router.push('/settings')} />
          <SettingsRow
            icon="shield-checkmark-outline"
            label={t('profile.privacy')}
            onPress={() => router.push('/privacy')}
          />
        </SettingsSection>

        {authenticated && <SecondaryButton title={t('profile.logout')} onPress={confirmSignOut} />}

        {__DEV__ && (
          <View style={styles.dev}>
            <LinkText onPress={() => router.push('/components-gallery')}>{t('profile.devGallery')}</LinkText>
            <LinkText onPress={() => router.push('/dev-notifications')}>Outils de notifications</LinkText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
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
  stats: { flexDirection: 'row', paddingVertical: spacing.md },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: colors.border },
  visitor: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg },
  center: { textAlign: 'center' },
  buttons: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.sm },
  dev: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.md },
});
