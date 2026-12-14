import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { authApi } from '@/services/auth.api';
import { queryClient } from '@/services/queryClient';
import {
  clearTokens,
  getRefreshToken,
  loadTokens,
  saveTokens,
  setSessionExpiredHandler,
} from '@/services/tokens';
import type { AuthResponse, AuthUser } from '@/types/api';

const USER_KEY = 'auth.user';
const WELCOME_KEY = 'app.welcomeSeen';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  /** L'écran d'accueil (connexion / visiteur) a déjà été passé. */
  welcomeSeen: boolean;
  restore: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  completeWelcome: () => Promise<void>;
  updateProfile: (fullName: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}

function parseUser(raw: string | null): AuthUser | null {
  try {
    const value = raw ? JSON.parse(raw) : null;
    return value && typeof value.id === 'number' ? (value as AuthUser) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => {
  const startSession = async (response: AuthResponse) => {
    await saveTokens({ accessToken: response.accessToken, refreshToken: response.refreshToken });
    await AsyncStorage.multiSet([
      [USER_KEY, JSON.stringify(response.user)],
      [WELCOME_KEY, '1'],
    ]);
    set({ status: 'authenticated', user: response.user, welcomeSeen: true });
  };

  /** Efface tout ce qui appartient à la session (jetons, profil, données en cache). */
  const dropSession = async () => {
    await clearTokens();
    await AsyncStorage.removeItem(USER_KEY);
    queryClient.clear();
    set({ status: 'anonymous', user: null });
  };

  // Le serveur a refusé définitivement le jeton de rafraîchissement : retour en mode visiteur
  setSessionExpiredHandler(() => {
    void dropSession();
  });

  return {
    status: 'loading',
    user: null,
    welcomeSeen: false,

    /**
     * Ne dépend jamais du réseau pour démarrer : avec un profil en cache, l'utilisateur est
     * connecté immédiatement et la vérification se fait en arrière-plan.
     */
    restore: async () => {
      const stored = await AsyncStorage.multiGet([WELCOME_KEY, USER_KEY]);
      const welcomeSeen = stored[0][1] === '1';
      const cachedUser = parseUser(stored[1][1]);

      if (!(await loadTokens())) {
        set({ status: 'anonymous', user: null, welcomeSeen });
        return;
      }

      if (cachedUser) {
        set({ status: 'authenticated', user: cachedUser, welcomeSeen: true });
        authApi
          .me()
          .then(async (user) => {
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
            set({ user });
          })
          .catch(() => {
            // Hors ligne : on garde le profil en cache. Un refus du serveur est géré par le
            // gestionnaire de session expirée.
          });
        return;
      }

      // Jetons sans profil en cache : une vérification courte est nécessaire
      try {
        const user = await authApi.me(8_000);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
        set({ status: 'authenticated', user, welcomeSeen: true });
      } catch {
        set({ status: 'anonymous', user: null, welcomeSeen });
      }
    },

    signIn: async (email, password) => {
      await startSession(await authApi.login(email.trim().toLowerCase(), password));
    },

    signUp: async ({ fullName, email, password }) => {
      await startSession(
        await authApi.register({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          acceptTerms: true,
        }),
      );
    },

    signOut: async () => {
      const refreshToken = getRefreshToken();
      await dropSession(); // l'interface passe en mode visiteur immédiatement
      if (refreshToken) void authApi.logout(refreshToken).catch(() => {});
    },

    completeWelcome: async () => {
      await AsyncStorage.setItem(WELCOME_KEY, '1');
      set({ welcomeSeen: true });
    },

    updateProfile: async (fullName) => {
      const user = await authApi.updateProfile(fullName.trim());
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
      set({ user });
    },

    /** Le serveur déconnecte les autres appareils et renvoie de nouveaux jetons pour celui-ci. */
    changePassword: async (currentPassword, newPassword) => {
      await saveTokens(await authApi.changePassword(currentPassword, newPassword));
    },

    deleteAccount: async (password) => {
      await authApi.deleteAccount(password);
      await dropSession();
    },
  };
});
