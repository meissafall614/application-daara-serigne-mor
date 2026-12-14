import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/auth.store';

export function useConfirmSignOut() {
  const { t } = useTranslation();
  const signOut = useAuthStore((state) => state.signOut);

  return useCallback(
    () =>
      Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('profile.logout'), style: 'destructive', onPress: () => void signOut() },
      ]),
    [signOut, t],
  );
}
