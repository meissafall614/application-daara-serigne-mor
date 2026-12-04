import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import * as Updates from 'expo-updates';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DevSettings, I18nManager } from 'react-native';
import ar from './locales/ar';
import fr from './locales/fr';

export type AppLanguage = 'fr' | 'ar';

const LANGUAGE_KEY = 'app.language';
const RTL_PENDING_KEY = 'app.rtlReloadPending';

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, ar: { translation: ar } },
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export const isRtl = (language: string) => language === 'ar';

function detectDeviceLanguage(): AppLanguage {
  return getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'fr';
}

async function reloadApp() {
  try {
    if (__DEV__) DevSettings.reload();
    else await Updates.reloadAsync();
  } catch {
    DevSettings.reload();
  }
}

/**
 * Aligne le sens de lecture natif sur la langue.
 * Un changement de sens RTL exige un rechargement de l'application.
 * Retourne true si un rechargement a été déclenché.
 */
async function applyDirection(language: AppLanguage): Promise<boolean> {
  const rtl = isRtl(language);

  if (I18nManager.isRTL === rtl) {
    await AsyncStorage.removeItem(RTL_PENDING_KEY);
    return false;
  }

  // Garde-fou : un seul rechargement par changement, pour éviter toute boucle.
  if ((await AsyncStorage.getItem(RTL_PENDING_KEY)) === String(rtl)) return false;

  await AsyncStorage.setItem(RTL_PENDING_KEY, String(rtl));
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(rtl);
  await reloadApp();
  return true;
}

/** À appeler au démarrage. Retourne true si l'application est en train de se recharger. */
export async function bootstrapLanguage(): Promise<boolean> {
  const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
  const language: AppLanguage =
    stored === 'fr' || stored === 'ar' ? stored : detectDeviceLanguage();
  await i18n.changeLanguage(language);
  return applyDirection(language);
}

/** Changement de langue depuis l'interface (recharge l'app si le sens change). */
export async function setAppLanguage(language: AppLanguage): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
  await i18n.changeLanguage(language);
  await applyDirection(language);
}

export default i18n;
