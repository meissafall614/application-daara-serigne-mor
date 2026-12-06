export type RangeResult = { start: number; end: number } | 'ignore' | 'unsatisfiable';

/**
 * Interprète l'en-tête HTTP Range (une seule plage).
 * - 'ignore' : en-tête absent de sens ou multi-plages : on sert le fichier entier (200)
 * - 'unsatisfiable' : plage hors du fichier : réponse 416
 */
export function parseRange(header: string, size: number): RangeResult {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return 'ignore';
  const [, rawStart, rawEnd] = match;
  if (rawStart === '' && rawEnd === '') return 'ignore';

  if (rawStart === '') {
    // « bytes=-N » : les N derniers octets
    const suffix = Number(rawEnd);
    if (suffix === 0 || size === 0) return 'unsatisfiable';
    return { start: Math.max(size - suffix, 0), end: size - 1 };
  }

  const start = Number(rawStart);
  if (rawEnd !== '' && Number(rawEnd) < start) return 'ignore';
  if (start >= size) return 'unsatisfiable';
  const end = rawEnd === '' ? size - 1 : Math.min(Number(rawEnd), size - 1);
  return { start, end };
}
