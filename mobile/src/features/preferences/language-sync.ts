import { apiFetch } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';

/** Mémorise la langue choisie sur le compte (le serveur adapte alors la langue des notifications). */
export async function syncLanguageChoice(language: 'fr' | 'ar'): Promise<void> {
  if (useAuthStore.getState().status !== 'authenticated') return;
  try {
    await apiFetch('/me/preferences', { method: 'PATCH', body: { language }, timeoutMs: 2_500 });
  } catch {
    // hors ligne : la langue de l'appareil est de toute façon renvoyée à chaque lancement
  }
}
