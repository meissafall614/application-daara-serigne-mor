import type { Href } from 'expo-router';

/**
 * Écran à ouvrir quand on touche une notification (rappel local ou envoi du serveur).
 * Les données ont la forme { screen, id } définie côté serveur.
 */
export function routeForNotification(data: Record<string, unknown> | null | undefined): Href | null {
  const screen = data?.screen;
  const id = Number(data?.id);
  const hasId = Number.isInteger(id) && id > 0;

  switch (screen) {
    case 'brochure':
      return hasId ? { pathname: '/brochure/[id]', params: { id: String(id) } } : '/bibliotheque';
    case 'video':
      return hasId ? { pathname: '/video/[id]', params: { id: String(id) } } : '/videos';
    case 'event':
      return hasId ? { pathname: '/event/[id]', params: { id: String(id) } } : '/activites';
    case 'announcement':
      return { pathname: '/activites', params: { tab: 'announcements' } };
    case 'prayer-times':
      return '/prayer-times';
    default:
      return null;
  }
}
