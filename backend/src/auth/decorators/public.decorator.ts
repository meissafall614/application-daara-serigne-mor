import { applyDecorators, SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const IS_OPTIONAL_AUTH_KEY = 'isOptionalAuth';

/** Rend une route accessible sans jeton. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/**
 * Route publique qui identifie l'utilisateur s'il envoie un jeton valide,
 * sans jamais refuser un visiteur anonyme.
 */
export const OptionalAuth = () =>
  applyDecorators(SetMetadata(IS_PUBLIC_KEY, true), SetMetadata(IS_OPTIONAL_AUTH_KEY, true));
