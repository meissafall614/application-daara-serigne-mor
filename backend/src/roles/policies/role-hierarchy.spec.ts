import { RoleName as R } from '../enums/role-name.enum.js';
import { canManageRole } from './role-hierarchy.js';

describe('canManageRole', () => {
  it("l'éditeur ne peut pas gérer un administrateur", () => {
    expect(canManageRole(R.EDITOR, R.ADMIN)).toBe(false);
  });

  it("l'éditeur ne peut pas gérer un autre éditeur", () => {
    expect(canManageRole(R.EDITOR, R.EDITOR)).toBe(false);
  });

  it("l'éditeur peut gérer un membre", () => {
    expect(canManageRole(R.EDITOR, R.MEMBER)).toBe(true);
  });

  it("l'administrateur peut gérer tous les niveaux", () => {
    expect(canManageRole(R.ADMIN, R.ADMIN)).toBe(true);
    expect(canManageRole(R.ADMIN, R.EDITOR)).toBe(true);
    expect(canManageRole(R.ADMIN, R.MEMBER)).toBe(true);
  });

  it('le membre ne gère personne', () => {
    expect(canManageRole(R.MEMBER, R.MEMBER)).toBe(false);
  });
});
