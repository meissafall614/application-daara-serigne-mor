import { ApiError, request, RequestOptions } from './http';
import { getAccessTokenSync, getValidAccessToken, refreshAccessToken } from './tokens';

export { ApiError } from './http';

export interface ApiInit extends Omit<RequestOptions, 'token'> {
  /** false : n'envoie jamais de jeton (connexion, inscription, déconnexion). */
  auth?: boolean;
}

/**
 * Appel d'API avec session : jeton ajouté s'il existe, renouvelé avant expiration,
 * et rejoué une seule fois après un 401.
 */
export async function apiFetch<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { auth = true, ...options } = init;
  const token = auth ? await getValidAccessToken() : null;

  try {
    return await request<T>(path, { ...options, token });
  } catch (error) {
    if (!(auth && token && error instanceof ApiError && error.status === 401)) throw error;

    // Un autre appel a peut-être déjà renouvelé le jeton pendant que celui-ci était en vol.
    const current = getAccessTokenSync();
    const retryToken = current && current !== token ? current : await refreshAccessToken();
    if (!retryToken) throw error;

    return request<T>(path, { ...options, token: retryToken });
  }
}
