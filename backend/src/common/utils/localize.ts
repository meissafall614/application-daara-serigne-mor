import type { LocalizedText } from '../types/localized-text.js';

/** Texte dans la langue demandée, avec repli sur le français. */
export function pickLocalized(text: LocalizedText | null | undefined, language: string): string {
  if (!text) return '';
  const value = (text as unknown as Record<string, string | undefined>)[language];
  return value && value.trim() ? value : text.fr;
}
