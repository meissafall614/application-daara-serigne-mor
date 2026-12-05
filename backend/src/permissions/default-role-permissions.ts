import { RoleName } from '../roles/enums/role-name.enum.js';
import { PermissionCode as P } from './permission-code.enum.js';

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleName, P[]> = {
  // Les fonctions personnelles du membre (favoris, profil) ne demandent qu'une connexion.
  [RoleName.MEMBER]: [],

  [RoleName.EDITOR]: [
    P.BACKOFFICE_ACCESS,
    P.BROCHURE_CREATE,
    P.BROCHURE_UPDATE,
    P.VIDEO_CREATE,
    P.VIDEO_UPDATE,
    P.VIDEO_PUBLISH,
    P.BIOGRAPHY_CREATE,
    P.BIOGRAPHY_UPDATE,
    P.EVENT_CREATE,
    P.EVENT_UPDATE,
    P.ANNOUNCEMENT_CREATE,
    P.ANNOUNCEMENT_UPDATE,
  ],

  // L'administrateur possède toujours toutes les permissions.
  [RoleName.ADMIN]: Object.values(P),
};
