import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  SessionService,
  type Principal,
  type SessionRequest,
} from '../identity/session.service.js';
import { permits, type Permission } from './domain/permissions.js';
import {
  ApiKeyAuthService,
  type KeyPrincipal,
} from '../identity/api-key-auth.service.js';

const permissionKey = 'webhooks:permission';
export const RequirePermission = (permission: Permission) =>
  SetMetadata(permissionKey, permission);

export interface AuthorizedRequest extends SessionRequest {
  method: string;
  params: { organizationId?: string; projectId?: string };
  principal?: Principal;
  apiKey?: KeyPrincipal;
  organizationId?: string;
}

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    private readonly keys: ApiKeyAuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.getAllAndOverride<Permission>(
      permissionKey,
      [context.getHandler(), context.getClass()],
    );
    const request = context.switchToHttp().getRequest<AuthorizedRequest>();
    const organizationId = request.params.organizationId?.toLowerCase();
    if (
      !permission ||
      !organizationId ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(
        organizationId,
      )
    )
      throw new ForbiddenException();
    if (request.headers.authorization) {
      const key = await this.keys.authenticate(request.headers.authorization);
      if (
        key.organizationId !== organizationId ||
        key.projectId !== request.params.projectId?.toLowerCase() ||
        !key.scopes.includes(permission) ||
        [
          'membership.read',
          'membership.manage',
          'apiKey.manage',
          'audit.read',
        ].includes(permission)
      )
        throw new ForbiddenException();
      request.apiKey = key;
      request.organizationId = organizationId;
      return true;
    }
    const principal = await this.sessions.authenticate(
      request,
      !['GET', 'HEAD', 'OPTIONS'].includes(request.method),
    );
    const membership = principal.memberships.find(
      (item) => item.organizationId === organizationId,
    );
    if (!membership || !permits(membership.role, permission))
      throw new ForbiddenException();
    request.principal = principal;
    request.organizationId = organizationId;
    return true;
  }
}
