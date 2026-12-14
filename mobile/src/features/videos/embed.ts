const YOUTUBE = /^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}$/;
const VIMEO = /^https:\/\/player\.vimeo\.com\/video\/\d{5,12}$/;

export interface EmbedSource {
  html: string;
  /** Origine envoyée comme « Referer » : YouTube refuse l'intégration sans origine HTTPS. */
  baseUrl: string;
}

/**
 * Page HTML d'intégration. Seuls les liens YouTube et Vimeo exacts sont acceptés :
 * l'adresse est revérifiée ici, même si le serveur l'a déjà validée.
 */
export function buildEmbedSource(embedUrl: string | null | undefined): EmbedSource | null {
  if (!embedUrl) return null;

  const youtube = YOUTUBE.test(embedUrl);
  const vimeo = VIMEO.test(embedUrl);
  if (!youtube && !vimeo) return null;

  const src = youtube ? `${embedUrl}?playsinline=1&rel=0&modestbranding=1` : `${embedUrl}?playsinline=1`;
  const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style></head><body><iframe src="${src}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;

  return { html, baseUrl: youtube ? 'https://www.youtube.com/' : 'https://vimeo.com/' };
}

/** Seuls les liens https peuvent être ouverts à l'extérieur de l'application. */
export const isHttpsUrl = (value: string | null | undefined): value is string =>
  !!value && /^https:\/\//i.test(value);
