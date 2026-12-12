export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1').replace(
  /\/+$/,
  '',
);

/** Les URLs de l'API sont relatives à sa racine (ex. /files/12) ; liens externes et fichiers locaux restent tels quels. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^(https?|file):\/\//i.test(path) ? path : `${API_BASE_URL}${path}`;
}
