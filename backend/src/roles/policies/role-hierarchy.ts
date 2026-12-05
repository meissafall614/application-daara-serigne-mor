import { RoleName } from '../enums/role-name.enum.js';

const RANK: Record<RoleName, number> = {
  [RoleName.MEMBER]: 1,
  [RoleName.EDITOR]: 2,
  [RoleName.ADMIN]: 3,
};

export const isAdmin = (role: RoleName): boolean => role === RoleName.ADMIN;

export const outranks = (actor: RoleName, target: RoleName): boolean =>
  RANK[actor] > RANK[target];

/**
 * Un administrateur gère tous les niveaux.
 * Les autres ne gèrent que les rôles strictement inférieurs au leur :
 * un éditeur ne peut donc jamais toucher à un administrateur (ni à un autre éditeur).
 */
export const canManageRole = (actor: RoleName, target: RoleName): boolean =>
  isAdmin(actor) || outranks(actor, target);
