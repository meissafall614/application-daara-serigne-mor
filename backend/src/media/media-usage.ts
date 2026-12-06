/**
 * Colonnes qui référencent un fichier et appartiennent à un contenu publiable
 * (colonnes `status` et `deleted_at` obligatoires). Un fichier est public
 * si et seulement si l'une de ces colonnes le référence dans un contenu publié.
 * Les événements s'ajoutent ici dans la partie B.
 */
export const PUBLISHED_USAGES = [
  { table: 'brochures', column: 'file_id' },
  { table: 'brochures', column: 'cover_id' },
  { table: 'videos', column: 'file_id' },
  { table: 'videos', column: 'thumbnail_id' },
  { table: 'biography_sections', column: 'image_id' },
] as const;
