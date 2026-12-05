import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthUser } from '../../auth/types/auth.types.js';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permission-code.enum.js';
import { PermissionsService } from '../permissions.service.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissions: PermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<PermissionCode[] | undefined>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;

    const user = context.switchToHttp().getRequest<{ user?: AuthUser }>().user;
    if (!user) throw new UnauthorizedException();

    // user.role est relu en base à chaque requête par JwtStrategy : un changement de rôle est immédiat.
    const granted = await this.permissions.getCodesForRole(user.role);
    if (!required.every((code) => granted.has(code))) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer cette action");
    }
    return true;
  }
}
