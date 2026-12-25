import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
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
import { actorFrom } from '../authorization/project-authorization.js';
import { DestinationService } from './destination.service.js';

function input(body: unknown): Record<string, unknown> & { url: string } {
  if (!body || typeof body !== 'object') throw new BadRequestException();
  const data = body as Record<string, unknown>;
  if (typeof data.url !== 'string' || data.url.length > 2048)
    throw new BadRequestException();
  return { ...data, url: data.url };
}
@Controller('v1/organizations/:organizationId/projects/:projectId/destinations')
@UseGuards(PermissionGuard)
export class DestinationController {
  constructor(private readonly destinations: DestinationService) {}
  @Get()
  @RequirePermission('destination.read')
  list(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
  ) {
    return this.destinations.list(r.organizationId!, project);
  }
  @Post()
  @RequirePermission('destination.write')
  create(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Body() body: unknown,
  ) {
    const data = input(body);
    if (
      typeof data.name !== 'string' ||
      !data.name.trim() ||
      data.name.trim().length > 120
    )
      throw new BadRequestException();
    return this.destinations.create(
      r.organizationId!,
      project,
      actorFrom(r),
      data.name.trim(),
      data.url,
      data.headers,
    );
  }
  @Patch(':id')
  @RequirePermission('destination.write')
  update(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const data = input(body);
    return this.destinations.update(
      r.organizationId!,
      project,
      id,
      actorFrom(r),
      data.url,
      data.headers,
    );
  }
  @Post(':id/rotate')
  @RequirePermission('destination.write')
  rotate(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.destinations.rotate(
      r.organizationId!,
      project,
      id,
      actorFrom(r),
    );
  }
  @Delete(':id/keys/:key')
  @RequirePermission('destination.write')
  async revoke(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('key', ParseUUIDPipe) key: string,
  ) {
    await this.destinations.revoke(
      r.organizationId!,
      project,
      id,
      key,
      actorFrom(r),
    );
    return { status: 'revoked' };
  }
  @Delete(':id')
  @RequirePermission('destination.write')
  async disable(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.destinations.disable(
      r.organizationId!,
      project,
      id,
      actorFrom(r),
    );
    return { status: 'disabled' };
  }
}
