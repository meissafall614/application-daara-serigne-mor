import { PermissionCode as P } from '../../permissions/permission-code.enum.js';
import { PublicationStatus as S } from '../enums/publication-status.enum.js';
import { canEditContent, getRequiredPermission } from './publication-workflow.js';

const perms = { update: P.BROCHURE_UPDATE, publish: P.BROCHURE_PUBLISH, delete: P.BROCHURE_DELETE };

describe('publication workflow', () => {
  it("l'éditeur peut soumettre un brouillon à validation", () => {
    expect(getRequiredPermission(S.DRAFT, S.PENDING_REVIEW, perms)).toBe(P.BROCHURE_UPDATE);
  });

  it('la publication exige la permission de publier', () => {
    expect(getRequiredPermission(S.PENDING_REVIEW, S.PUBLISHED, perms)).toBe(P.BROCHURE_PUBLISH);
    expect(getRequiredPermission(S.DRAFT, S.PUBLISHED, perms)).toBe(P.BROCHURE_PUBLISH);
  });

  it("l'archivage exige la permission de supprimer", () => {
    expect(getRequiredPermission(S.PUBLISHED, S.ARCHIVED, perms)).toBe(P.BROCHURE_DELETE);
  });

  it('une transition inconnue est interdite', () => {
    expect(getRequiredPermission(S.PUBLISHED, S.PENDING_REVIEW, perms)).toBeNull();
    expect(getRequiredPermission(S.ARCHIVED, S.PUBLISHED, perms)).toBeNull();
  });

  it('modifier un contenu publié exige le droit de publier', () => {
    const editor = new Set([P.BROCHURE_UPDATE]);
    expect(canEditContent(S.DRAFT, editor, perms)).toBe(true);
    expect(canEditContent(S.PUBLISHED, editor, perms)).toBe(false);
    expect(canEditContent(S.PUBLISHED, new Set([P.BROCHURE_PUBLISH]), perms)).toBe(true);
  });
});
