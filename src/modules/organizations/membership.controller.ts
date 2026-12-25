import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  PermissionGuard,
  RequirePermission,
  type AuthorizedRequest,
} from '../authorization/permission.guard.js';
import type { Role } from '../authorization/domain/permissions.js';
import { MembershipService } from './membership.service.js';

function uuid(value: string): string {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  )
    throw new BadRequestException();
  return value.toLowerCase();
}
function roleFrom(body: unknown): Role {
  const role =
    body && typeof body === 'object' && 'role' in body ? body.role : undefined;
  if (
    !['Owner', 'Admin', 'Developer', 'Viewer'].includes(String(role)) ||
    typeof role !== 'string'
  )
    throw new BadRequestException();
  return role as Role;
}

@Controller('v1/organizations/:organizationId/memberships')
@UseGuards(PermissionGuard)
export class MembershipController {
  constructor(private readonly memberships: MembershipService) {}

  @Get()
  @RequirePermission('membership.read')
  list(@Req() request: AuthorizedRequest) {
    return this.memberships.list(request.organizationId!);
  }

  @Post()
  @RequirePermission('membership.manage')
  async create(@Req() request: AuthorizedRequest, @Body() body: unknown) {
    const userId =
      body &&
      typeof body === 'object' &&
      'userId' in body &&
      typeof body.userId === 'string'
        ? uuid(body.userId)
        : undefined;
    if (!userId) throw new BadRequestException();
    await this.memberships.change(
      request.organizationId!,
      request.principal!.userId,
      userId,
      roleFrom(body),
      true,
    );
    return { userId };
  }

  @Patch(':userId')
  @RequirePermission('membership.manage')
  async update(
    @Req() request: AuthorizedRequest,
    @Param('userId') userId: string,
    @Body() body: unknown,
  ) {
    await this.memberships.change(
      request.organizationId!,
      request.principal!.userId,
      uuid(userId),
      roleFrom(body),
    );
    return { status: 'updated' };
  }

  @Delete(':userId')
  @RequirePermission('membership.manage')
  async remove(
    @Req() request: AuthorizedRequest,
    @Param('userId') userId: string,
  ) {
    await this.memberships.change(
      request.organizationId!,
      request.principal!.userId,
      uuid(userId),
      null,
    );
    return { status: 'removed' };
  }
}
