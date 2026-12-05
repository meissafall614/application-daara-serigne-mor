import { SetMetadata } from '@nestjs/common';
import { PermissionCode } from '../permission-code.enum.js';

export const PERMISSIONS_KEY = 'requiredPermissions';

/** La route exige TOUTES les permissions listées. */
export const RequirePermissions = (...permissions: PermissionCode[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
