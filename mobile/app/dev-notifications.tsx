import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { SecondaryButton } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { getPushToken, REGISTRATION_CACHE_KEY } from '@/features/notifications/device';
import { syncPrayerReminders } from '@/features/prayers/reminders';
import { usePrayerReminderStore } from '@/features/prayers/reminders-store';
import { spacing } from '@/theme';

export default function DevNotificationsScreen() {
  if (!__DEV__) return <Redirect href="/" />;

  const [log, setLog] = useState('');
  const minutes = usePrayerReminderStore((state) => state.minutes);

  const scheduleTest = async () => {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Rappel de test', body: 'Touchez pour ouvrir les horaires.', data: { screen: 'prayer-times' }, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 20, channelId: 'default' },
    });
    setLog('Notification locale programmée dans 20 secondes (fermez l’application pour tester le toucher à froid).');
  };

  const listScheduled = async () => {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    const prayers = all.filter((n) => n.identifier.startsWith('prayer-'));
    setLog(
      `${all.length} programmée(s), dont ${prayers.length} rappel(s) de prières.\n` +
        prayers
          .slice(0, 6)
          .map((n) => n.identifier)
          .join('\n'),
    );
  };

  const syncNow = async () => {
    await syncPrayerReminders(minutes);
    await listScheduled();
  };

  const showToken = async () => {
    const token = await getPushToken();
    const cache = await AsyncStorage.getItem(REGISTRATION_CACHE_KEY);
    setLog(`Jeton : ${token ?? 'indisponible (simulateur, permission ou projectId)'}\nCache : ${cache ?? 'vide'}`);
  };

  const resetCache = async () => {
    await AsyncStorage.removeItem(REGISTRATION_CACHE_KEY);
    setLog('Cache d’enregistrement effacé : le prochain lancement se réenregistre.');
  };

  return (
    <Screen>
      <AppHeader showBack title="Notifications (dev)" />
      <ScrollView contentContainerStyle={styles.content}>
        <SecondaryButton title="Rappel local dans 20 s" onPress={() => void scheduleTest()} />
        <SecondaryButton title="Lister les notifications programmées" onPress={() => void listScheduled()} />
        <SecondaryButton title={`Synchroniser les rappels de prières (${minutes} min)`} onPress={() => void syncNow()} />
        <SecondaryButton title="Jeton Expo et état d’enregistrement" onPress={() => void showToken()} />
        <SecondaryButton title="Effacer le cache d’enregistrement" onPress={() => void resetCache()} />
        {log ? <AppText>{log}</AppText> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.sm },
});
