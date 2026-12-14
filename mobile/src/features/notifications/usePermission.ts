import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Linking } from 'react-native';
import { useAuthStore } from '@/store/auth.store';
import { registerDevice } from './device';

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export function useNotificationPermission() {
  const { i18n } = useTranslation();
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const [state, setState] = useState<PermissionState | null>(null);

  const refresh = useCallback(async () => {
    const permission = await Notifications.getPermissionsAsync();
    setState(permission.granted ? 'granted' : permission.canAskAgain ? 'undetermined' : 'denied');
  }, []);

  // Relu au retour des réglages du téléphone
  useEffect(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  /** Demande l'autorisation, ou ouvre les réglages si elle a déjà été refusée. */
  const enable = useCallback(async () => {
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && !permission.canAskAgain) {
      await Linking.openSettings();
      return;
    }
    if (!permission.granted) await Notifications.requestPermissionsAsync();

    await refresh();
    await registerDevice(userId, i18n.language).catch(() => {});
  }, [i18n.language, refresh, userId]);

  return { state, enable, refresh };
}
