import * as SecureStore from 'expo-secure-store';
import type { TokenPair } from '@/types/api';
import { ApiError, request } from './http';

const ACCESS_KEY = 'auth.accessToken';
const REFRESH_KEY = 'auth.refreshToken';
const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

/** Rafraîchit le jeton quand il reste moins de 30 secondes de validité. */
const REFRESH_MARGIN_MS = 30_000;

let memory: TokenPair | null = null;
let refreshing: Promise<string | null> | null = null;
let onSessionExpired: (() => void) | null = null;

/** Appelé quand le serveur refuse définitivement le jeton de rafraîchissement. */
export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

export const getAccessTokenSync = (): string | null => memory?.accessToken ?? null;
export const getRefreshToken = (): string | null => memory?.refreshToken ?? null;

/** Charge les jetons depuis le stockage sécurisé. Retourne true s'ils existent. */
export async function loadTokens(): Promise<boolean> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_KEY, STORE_OPTIONS),
    SecureStore.getItemAsync(REFRESH_KEY, STORE_OPTIONS),
  ]);
  memory = accessToken && refreshToken ? { accessToken, refreshToken } : null;
  return memory !== null;
}

export async function saveTokens(pair: TokenPair): Promise<void> {
  memory = pair;
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_KEY, pair.accessToken, STORE_OPTIONS),
    SecureStore.setItemAsync(REFRESH_KEY, pair.refreshToken, STORE_OPTIONS),
  ]);
}

export async function clearTokens(): Promise<void> {
  memory = null;
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_KEY, STORE_OPTIONS),
    SecureStore.deleteItemAsync(REFRESH_KEY, STORE_OPTIONS),
  ]);
}

/** Millisecondes avant l'expiration du jeton, ou null s'il est illisible. */
function expiresInMs(token: string): number | null {
  try {
    const segment = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(segment + '='.repeat((4 - (segment.length % 4)) % 4)));
    return typeof payload.exp === 'number' ? payload.exp * 1000 - Date.now() : null;
  } catch {
    return null;
  }
}

/**
 * Jeton d'accès à envoyer : renouvelé au préalable s'il est sur le point d'expirer.
 * En cas de panne réseau, on garde l'ancien jeton (le 401 éventuel sera traité ensuite).
 */
export async function getValidAccessToken(): Promise<string | null> {
  if (!memory) return null;

  const remaining = expiresInMs(memory.accessToken);
  if (remaining !== null && remaining < REFRESH_MARGIN_MS) {
    try {
      return await refreshAccessToken();
    } catch {
      return memory?.accessToken ?? null;
    }
  }
  return memory.accessToken;
}

/**
 * Un seul rafraîchissement à la fois. Le serveur change le jeton de rafraîchissement à chaque
 * usage et révoque TOUTES les sessions si un ancien jeton est rejoué : les appels simultanés
 * doivent donc partager la même demande.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshing) {
    refreshing = doRefresh().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

async function doRefresh(): Promise<string | null> {
  const refreshToken = memory?.refreshToken;
  if (!refreshToken) return null;

  try {
    const pair = await request<TokenPair>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    });
    await saveTokens(pair);
    return pair.accessToken;
  } catch (error) {
    // Refus du serveur : la session est terminée. Une panne réseau, elle, ne déconnecte pas.
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      await clearTokens();
      onSessionExpired?.();
      return null;
    }
    throw error;
  }
}
