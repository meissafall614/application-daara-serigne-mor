import { PermissionCode } from '../../permissions/permission-code.enum.js';
import { PublicationStatus as S } from '../enums/publication-status.enum.js';

export interface WorkflowPermissions {
  update: PermissionCode;
  publish: PermissionCode;
  delete: PermissionCode;
}

/** Permission exigée pour passer de `from` à `to`, ou null si la transition est interdite. */
export function getRequiredPermission(
  from: S,
  to: S,
  p: WorkflowPermissions,
): PermissionCode | null {
  const table: Record<S, Partial<Record<S, PermissionCode>>> = {
    [S.DRAFT]: { [S.PENDING_REVIEW]: p.update, [S.PUBLISHED]: p.publish, [S.ARCHIVED]: p.delete },
    [S.PENDING_REVIEW]: { [S.DRAFT]: p.update, [S.PUBLISHED]: p.publish, [S.ARCHIVED]: p.delete },
    [S.PUBLISHED]: { [S.DRAFT]: p.publish, [S.ARCHIVED]: p.delete },
    [S.ARCHIVED]: { [S.DRAFT]: p.publish },
  };
  return table[from][to] ?? null;
}

/** Un contenu publié ou archivé ne se modifie qu'avec le droit de publier. */
export function canEditContent(
  status: S,
  held: ReadonlySet<string>,
  p: WorkflowPermissions,
): boolean {
  const needed = status === S.DRAFT || status === S.PENDING_REVIEW ? p.update : p.publish;
  return held.has(needed);
}
