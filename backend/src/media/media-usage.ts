/**
 * Colonnes qui référencent un fichier et appartiennent à un contenu publiable
 * (colonnes `status` et `deleted_at` obligatoires). Un fichier est public
 * si et seulement si l'une de ces colonnes le référence dans un contenu publié.
 */
export const PUBLISHED_USAGES = [
  { table: 'brochures', column: 'file_id' },
  { table: 'brochures', column: 'cover_id' },
  { table: 'videos', column: 'file_id' },
  { table: 'videos', column: 'thumbnail_id' },
  { table: 'biography_sections', column: 'image_id' },
  { table: 'events', column: 'poster_id' },
] as const;

/** Toutes les références à un fichier, publiées ou non : sert à détecter les orphelins. */
export const ALL_USAGES = [
  ...PUBLISHED_USAGES,
  { table: 'users', column: 'avatar_id' },
] as const;
