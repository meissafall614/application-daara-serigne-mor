import { useQueryClient } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SettingsRow, SettingsSection, SettingsSwitchRow } from '@/components/settings/Settings';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ChoiceSheet } from '@/components/ui/ChoiceSheet';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { Screen } from '@/components/ui/Screen';
import { useConfirmSignOut } from '@/features/auth/useConfirmSignOut';
import { removeDownload } from '@/features/downloads/service';
import { useDownloadsStore } from '@/features/downloads/store';
import { useClearHistory } from '@/features/history/api';
import { registerDevice } from '@/features/notifications/device';
import { useNotificationPermission } from '@/features/notifications/usePermission';
import { REMINDER_CHOICES, usePrayerReminderStore } from '@/features/prayers/reminders-store';
import { usePreferences, useUpdatePreferences } from '@/features/preferences/api';
import { ensureNotificationPermission } from '@/features/reminders/service';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import type { UserPreferences } from '@/types/api';

type NotifyKey = 'notifyPrayers' | 'notifyBrochures' | 'notifyVideos' | 'notifyEvents' | 'notifyAnnouncements';

const CATEGORIES: Array<{ key: NotifyKey; label: string }> = [
  { key: 'notifyPrayers', label: 'prayers' },
  { key: 'notifyBrochures', label: 'brochures' },
  { key: 'notifyVideos', label: 'videos' },
  { key: 'notifyEvents', label: 'events' },
  { key: 'notifyAnnouncements', label: 'announcements' },
];

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const authenticated = useAuthStore((state) => state.status === 'authenticated') && !!user;
  const confirmSignOut = useConfirmSignOut();

  const permission = useNotificationPermission();
  const preferences = usePreferences();
  const updatePreferences = useUpdatePreferences();
  const clearHistory = useClearHistory();

  const reminderMinutes = usePrayerReminderStore((state) => state.minutes);
  const setReminderMinutes = usePrayerReminderStore((state) => state.setMinutes);
  const downloads = useDownloadsStore((state) => state.items);
  const downloadIds = Object.keys(downloads).map(Number);

  const [sheetOpen, setSheetOpen] = useState(false);

  const permissionState = permission.state ?? 'undetermined';
  const permissionColor =
    permissionState === 'granted' ? colors.success : permissionState === 'denied' ? colors.error : colors.textSecondary;

  const chooseReminder = async (key: string) => {
    setSheetOpen(false);
    const minutes = Number(key);

    if (minutes > 0) {
      if ((await ensureNotificationPermission()) !== 'granted') {
        Alert.alert(t('eventDetail.permissionDeniedTitle'), t('eventDetail.permissionDeniedMessage'), [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('eventDetail.openSettings'), onPress: () => void Linking.openSettings() },
        ]);
        return;
      }
      await permission.refresh();
      void registerDevice(user?.id ?? null, i18n.language).catch(() => {});
    }

    setReminderMinutes(minutes); // PrayerReminderSync reprogramme aussitôt
    if (authenticated) updatePreferences.mutate({ prayerReminderMinutes: minutes });
  };

  const confirmClearHistory = () =>
    Alert.alert(t('settings.privacy.clearHistoryTitle'), t('settings.privacy.clearHistoryMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.clear'),
        style: 'destructive',
        onPress: () =>
          clearHistory.mutate(undefined, { onSuccess: () => Alert.alert(t('settings.privacy.cleared')) }),
      },
    ]);

  const confirmClearDownloads = () =>
    Alert.alert(t('settings.privacy.clearDownloadsTitle'), t('settings.privacy.clearDownloadsMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          downloadIds.forEach(removeDownload);
          queryClient.invalidateQueries({ queryKey: ['brochures'] });
        },
      },
    ]);

  const prefs: UserPreferences | undefined = preferences.data;

  return (
    <Screen>
      <AppHeader showBack title={t('settings.title')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.language}>
          <AppText variant="caption" weight="bold" color={colors.textSecondary}>
            {t('settings.sections.language').toUpperCase()}
          </AppText>
          <LanguageSwitcher />
        </View>

        <SettingsSection
          title={t('settings.sections.notifications')}
          footer={authenticated ? undefined : t('settings.notifications.visitorHint')}
        >
          <SettingsRow
            icon="notifications-outline"
            label={t('settings.notifications.permission')}
            value={t(`settings.notifications.${permissionState}`)}
            valueColor={permissionColor}
            onPress={() => void (permissionState === 'granted' ? Linking.openSettings() : permission.enable())}
          />
          {authenticated &&
            CATEGORIES.map(({ key, label }) => (
              <SettingsSwitchRow
                key={key}
                label={t(`settings.notifications.${label}`)}
                value={prefs?.[key] ?? true}
                disabled={!prefs}
                onValueChange={(value) => updatePreferences.mutate({ [key]: value })}
              />
            ))}
        </SettingsSection>

        <SettingsSection title={t('settings.sections.prayerReminders')} footer={t('settings.prayerReminder.hint')}>
          <SettingsRow
            icon="alarm-outline"
            label={t('settings.prayerReminder.label')}
            value={
              reminderMinutes > 0
                ? t('settings.prayerReminder.minutes', { count: reminderMinutes })
                : t('settings.prayerReminder.off')
            }
            onPress={() => setSheetOpen(true)}
          />
        </SettingsSection>

        <SettingsSection title={t('settings.sections.privacy')}>
          <SettingsRow icon="document-text-outline" label={t('settings.privacy.policy')} onPress={() => router.push('/privacy')} />
          {authenticated && (
            <SettingsRow
              icon="time-outline"
              label={t('settings.privacy.clearHistory')}
              onPress={confirmClearHistory}
            />
          )}
          {downloadIds.length > 0 && (
            <SettingsRow
              icon="cloud-offline-outline"
              label={t('settings.privacy.clearDownloads')}
              value={String(downloadIds.length)}
              onPress={confirmClearDownloads}
            />
          )}
        </SettingsSection>

        <SettingsSection title={t('settings.sections.account')}>
          {authenticated ? (
            <>
              <SettingsRow
                icon="person-outline"
                label={t('settings.account.personalInfo')}
                onPress={() => router.push('/account/profile')}
              />
              <SettingsRow
                icon="key-outline"
                label={t('settings.account.changePassword')}
                onPress={() => router.push('/account/password')}
              />
              <SettingsRow icon="log-out-outline" label={t('profile.logout')} onPress={confirmSignOut} />
              {user.role === 'member' && (
                <SettingsRow
                  icon="trash-outline"
                  label={t('settings.account.deleteAccount')}
                  destructive
                  onPress={() => router.push('/account/delete')}
                />
              )}
            </>
          ) : (
            <>
              <SettingsRow icon="log-in-outline" label={t('welcome.signIn')} onPress={() => router.push('/login')} />
              <SettingsRow
                icon="person-add-outline"
                label={t('welcome.createAccount')}
                onPress={() => router.push('/register')}
              />
            </>
          )}
        </SettingsSection>

        <SettingsSection title={t('settings.sections.about')}>
          <SettingsRow
            icon="information-circle-outline"
            label={t('app.name')}
            value={t('settings.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
          />
        </SettingsSection>
      </ScrollView>

      <ChoiceSheet
        visible={sheetOpen}
        title={t('settings.prayerReminder.pickTitle')}
        options={REMINDER_CHOICES.map((minutes) => ({
          key: String(minutes),
          label: minutes === 0 ? t('settings.prayerReminder.off') : t('settings.prayerReminder.minutes', { count: minutes }),
        }))}
        onSelect={(key) => void chooseReminder(key)}
        onClose={() => setSheetOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  language: { gap: spacing.sm },
});
