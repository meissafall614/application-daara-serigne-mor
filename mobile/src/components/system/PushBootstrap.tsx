import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQueryClient } from '@tanstack/react-query';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, AppState } from 'react-native';
import { registerDevice } from '@/features/notifications/device';
import { useAuthStore } from '@/store/auth.store';

const PROMPTED_KEY = 'push.prompted';

/**
 * - enregistre l'appareil auprès du serveur (silencieux tant que l'autorisation n'est pas accordée) ;
 * - réenregistre quand le compte ou la langue change (déconnexion = appareil anonyme) ;
 * - propose une seule fois d'activer les notifications ;
 * - actualise la boîte de réception quand une notification arrive.
 */
export function PushBootstrap() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const status = useAuthStore((state) => state.status);
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const welcomeSeen = useAuthStore((state) => state.welcomeSeen);

  useEffect(() => {
    if (status === 'loading') return;
    const register = () => registerDevice(userId, i18n.language).catch(() => {});
    void register();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void register();
    });
    return () => subscription.remove();
  }, [status, userId, i18n.language]);

  useEffect(() => {
    if (!welcomeSeen && status !== 'authenticated') return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (cancelled || !Device.isDevice) return;
      if (await AsyncStorage.getItem(PROMPTED_KEY)) return;

      const permission = await Notifications.getPermissionsAsync();
      await AsyncStorage.setItem(PROMPTED_KEY, '1');
      if (permission.granted || !permission.canAskAgain) return;

      Alert.alert(t('push.promptTitle'), t('push.promptMessage'), [
        { text: t('push.promptLater'), style: 'cancel' },
        {
          text: t('push.promptEnable'),
          onPress: async () => {
            const result = await Notifications.requestPermissionsAsync();
            if (result.granted) await registerDevice(userId, i18n.language).catch(() => {});
          },
        },
      ]);
    }, 1_500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [welcomeSeen, status]);

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(() => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
    });
    return () => subscription.remove();
  }, [queryClient]);

  return null;
}
