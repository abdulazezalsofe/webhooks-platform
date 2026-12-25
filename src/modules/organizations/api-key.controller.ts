import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  PermissionGuard,
  RequirePermission,
  type AuthorizedRequest,
} from '../authorization/permission.guard.js';
import type { Permission } from '../authorization/domain/permissions.js';
import { ApiKeyService, machineScopes } from './api-key.service.js';

@Controller('v1/organizations/:organizationId/api-keys')
@UseGuards(PermissionGuard)
export class ApiKeyController {
  constructor(private readonly keys: ApiKeyService) {}

  @Get()
  @RequirePermission('apiKey.manage')
  list(@Req() request: AuthorizedRequest) {
    return this.keys.list(request.organizationId!);
  }

  @Post()
  @RequirePermission('apiKey.manage')
  create(@Req() request: AuthorizedRequest, @Body() body: unknown) {
    const input =
      body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
    if (
      typeof input.projectId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        input.projectId,
      ) ||
      !Array.isArray(input.scopes) ||
      !input.scopes.length ||
      input.scopes.some(
        (scope: unknown) =>
          typeof scope !== 'string' ||
          !machineScopes.includes(scope as Permission),
      )
    )
      throw new BadRequestException();
    return this.keys.create(
      request.organizationId!,
      request.principal!.userId,
      input.projectId.toLowerCase(),
      [...new Set(input.scopes as Permission[])],
    );
  }

  @Delete(':id')
  @RequirePermission('apiKey.manage')
  async revoke(@Req() request: AuthorizedRequest, @Param('id') id: string) {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      )
    )
      throw new BadRequestException();
    await this.keys.revoke(
      request.organizationId!,
      request.principal!.userId,
      id.toLowerCase(),
    );
    return { status: 'revoked' };
  }
}
