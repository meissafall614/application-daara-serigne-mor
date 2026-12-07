import { SetMetadata } from '@nestjs/common';

export const SKIP_AUDIT_KEY = 'skipAudit';

/** Exclut une route (ou un contrôleur entier) du journal d'activité. */
export const SkipAudit = () => SetMetadata(SKIP_AUDIT_KEY, true);
