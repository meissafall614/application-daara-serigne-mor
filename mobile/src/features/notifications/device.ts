import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { apiFetch } from '@/services/api';

export const REGISTRATION_CACHE_KEY = 'push.registration.v1';
/** Le serveur supprime les appareils inactifs depuis 270 jours : on se réenregistre chaque semaine. */
const REFRESH_AFTER_MS = 7 * 86_400_000;

/** Jeton Expo de l'appareil, ou null (simulateur, autorisation absente, configuration manquante). */
export async function getPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  try {
    const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return data;
  } catch (error) {
    if (__DEV__) console.warn('Jeton de notification indisponible :', error);
    return null;
  }
}

/**
 * Enregistre l'appareil auprès du serveur, rattaché au compte connecté (userId) ou anonyme.
 * Silencieux : ne fait rien tant que l'utilisateur n'a pas autorisé les notifications.
 */
export async function registerDevice(userId: number | null, language: string): Promise<void> {
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;

  const token = await getPushToken();
  if (!token) return;

  const lang = language === 'ar' ? 'ar' : 'fr';
  const key = JSON.stringify({ token, userId, lang });

  try {
    const cached = JSON.parse((await AsyncStorage.getItem(REGISTRATION_CACHE_KEY)) ?? 'null');
    if (cached?.key === key && Date.now() - cached.at < REFRESH_AFTER_MS) return;
  } catch {
    // cache illisible : on se réenregistre
  }

  // Le jeton de connexion, s'il existe, rattache l'appareil au compte ; sinon il devient anonyme
  await apiFetch('/devices', {
    method: 'POST',
    body: { expoPushToken: token, platform: Platform.OS === 'ios' ? 'ios' : 'android', language: lang },
  });
  await AsyncStorage.setItem(REGISTRATION_CACHE_KEY, JSON.stringify({ key, at: Date.now() }));
}
