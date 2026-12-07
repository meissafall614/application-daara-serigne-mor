import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';
import type { AuthUser } from '../auth/types/auth.types.js';
import { pickAuditMetadata } from './audit-metadata.js';
import { AuditService } from './audit.service.js';
import { SKIP_AUDIT_KEY } from './decorators/skip-audit.decorator.js';

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const toSnake = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

/**
 * Journalise toute action réussie qui modifie des données et dont l'auteur est identifié.
 * Les routes sont journalisées par défaut ; @SkipAudit() sert à exclure les actions personnelles.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly audit: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    if (!MUTATING.has(request.method)) return next.handle();

    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_AUDIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skip) return next.handle();

    return next.handle().pipe(tap((result) => this.log(context, request, result)));
  }

  private log(context: ExecutionContext, request: Request & { user?: AuthUser }, result: unknown) {
    // Auteur : utilisateur connecté, ou utilisateur renvoyé par login / register
    const actorId = request.user?.id ?? (result as { user?: { id?: unknown } } | undefined)?.user?.id;
    if (typeof actorId !== 'number') return;

    const entityType = toSnake(context.getClass().name.replace(/Controller$/, ''));
    const paramId = Number(request.params?.id);
    const resultId = Number((result as { id?: unknown } | undefined)?.id);

    void this.audit.record({
      userId: actorId,
      action: `${entityType}.${context.getHandler().name}`,
      entityType,
      entityId: Number.isFinite(paramId) ? paramId : Number.isFinite(resultId) ? resultId : null,
      metadata: entityType === 'auth' ? null : pickAuditMetadata(request.body),
      ip: request.ip,
    });
  }
}
