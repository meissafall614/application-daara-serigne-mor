import { focusManager, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useDownloadsHydrated } from '@/features/downloads/store';
import { bootstrapLanguage } from '@/i18n';
import { queryClient } from '@/services/queryClient';
import { useAuthStore } from '@/store/auth.store';
import { fontAssets } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const [languageReady, setLanguageReady] = useState(false);
  const downloadsReady = useDownloadsHydrated();
  const status = useAuthStore((state) => state.status);
  const restoreSession = useAuthStore((state) => state.restore);

  useEffect(() => {
    bootstrapLanguage()
      .then((reloading) => {
        if (!reloading) setLanguageReady(true);
      })
      .catch(() => setLanguageReady(true));
  }, []);

  useEffect(() => {
    restoreSession().catch(() => {});
  }, [restoreSession]);

  // React Query : actualise les données périmées quand l'application revient au premier plan
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      focusManager.setFocused(state === 'active');
    });
    return () => subscription.remove();
  }, []);

  // Le splash natif reste affiché tant que polices, langue, session et téléchargements ne sont pas prêts
  const ready =
    (fontsLoaded || !!fontError) && languageReady && downloadsReady && status !== 'loading';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="welcome" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack>
    </QueryClientProvider>
  );
}
