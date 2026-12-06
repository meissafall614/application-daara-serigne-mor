/** Texte multilingue : le français est obligatoire, l'arabe et le wolof sont optionnels. */
export interface LocalizedText {
  fr: string;
  ar?: string;
  wo?: string;
}
