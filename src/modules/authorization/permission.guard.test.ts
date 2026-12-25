import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SessionService } from '../identity/session.service.js';
import { ApiKeyAuthService } from '../identity/api-key-auth.service.js';
import { PermissionGuard, type AuthorizedRequest } from './permission.guard.js';

test('permission guard checks the requested tenant and requires CSRF for mutations', async () => {
  const organizationId = '11111111-1111-4111-8111-111111111111';
  const other = '22222222-2222-4222-8222-222222222222';
  let csrfRequired = false;
  const sessions = {
    authenticate: async (_request: unknown, csrf: boolean) => {
      csrfRequired = csrf;
      return {
        userId: 'user',
        memberships: [{ organizationId, role: 'Viewer' }],
      };
    },
  } as unknown as SessionService;
  const reflector = {
    getAllAndOverride: () => 'project.read',
  } as unknown as Reflector;
  const guard = new PermissionGuard(
    reflector,
    sessions,
    {} as ApiKeyAuthService,
  );
  const request: AuthorizedRequest = {
    headers: {},
    socket: {},
    method: 'GET',
    params: { organizationId },
  };
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  assert.equal(await guard.canActivate(context), true);
  assert.equal(request.organizationId, organizationId);
  assert.equal(csrfRequired, false);
  request.params.organizationId = other;
  request.method = 'POST';
  await assert.rejects(guard.canActivate(context), ForbiddenException);
  assert.equal(csrfRequired, true);
  request.params.organizationId = 'invalid';
  await assert.rejects(guard.canActivate(context), ForbiddenException);
});
