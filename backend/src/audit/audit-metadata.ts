/** Valeurs simples sans risque, conservées telles quelles dans le journal. */
const SAFE_SCALAR_KEYS = [
  'status',
  'role',
  'cancelled',
  'isPinned',
  'audience',
  'type',
  'eventStatus',
] as const;

/**
 * Détail conservé dans le journal : les NOMS des champs envoyés, quelques valeurs sûres
 * et les codes de permissions. Jamais les textes saisis ni les mots de passe.
 */
export function pickAuditMetadata(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const source = body as Record<string, unknown>;
  const metadata: Record<string, unknown> = {};

  const fields = Object.keys(source);
  if (fields.length) metadata.fields = fields;

  for (const key of SAFE_SCALAR_KEYS) {
    const value = source[key];
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      metadata[key] = value;
    }
  }

  const permissions = source.permissions;
  if (
    Array.isArray(permissions) &&
    permissions.length <= 100 &&
    permissions.every((p) => typeof p === 'string' && p.length <= 60)
  ) {
    metadata.permissions = permissions;
  }

  return Object.keys(metadata).length ? metadata : null;
}
