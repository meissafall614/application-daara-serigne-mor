export type ExternalProvider = 'youtube' | 'vimeo' | 'facebook';

export interface ExternalVideoInfo {
  provider: ExternalProvider;
  embedUrl: string | null;
  thumbnailUrl: string | null;
}

const YOUTUBE_ID = /^[\w-]{11}$/;

/** Retourne les infos d'un lien autorisé (https, YouTube, Vimeo, Facebook), sinon null. */
export function parseExternalVideoUrl(raw: string): ExternalVideoInfo | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return null;

  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');

  // YouTube
  if (host === 'youtu.be' || host === 'youtube.com') {
    let id: string | null = null;
    if (host === 'youtu.be') {
      id = url.pathname.slice(1).split('/')[0] || null;
    } else if (url.pathname === '/watch') {
      id = url.searchParams.get('v');
    } else {
      id = /^\/(?:embed|shorts|live)\/([\w-]{11})(?:[/?]|$)/.exec(url.pathname)?.[1] ?? null;
    }
    if (!id || !YOUTUBE_ID.test(id)) return null;
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${id}`,
      thumbnailUrl: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const pattern = host === 'vimeo.com' ? /^\/(\d{5,12})(?:\/|$)/ : /^\/video\/(\d{5,12})(?:\/|$)/;
    const id = pattern.exec(url.pathname)?.[1];
    if (!id) return null;
    return { provider: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}`, thumbnailUrl: null };
  }

  // Facebook : pas d'intégration fiable, le lien s'ouvre dans le navigateur
  if ((host === 'facebook.com' || host === 'fb.watch') && url.pathname.length > 1) {
    return { provider: 'facebook', embedUrl: null, thumbnailUrl: null };
  }

  return null;
}
