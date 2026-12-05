import { RoleName } from '../../roles/enums/role-name.enum.js';

/** Contenu du jeton d'accès. */
export interface JwtPayload {
  sub: number;
  email: string;
  role: RoleName;
}

/** Utilisateur attaché à la requête (request.user). */
export interface AuthUser {
  id: number;
  email: string;
  role: RoleName;
}
