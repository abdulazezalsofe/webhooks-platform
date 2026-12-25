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
import { actorFrom } from '../authorization/project-authorization.js';
import { SourceService } from './source.service.js';

function id(value: string): string {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  )
    throw new BadRequestException();
  return value.toLowerCase();
}

@Controller('v1/organizations/:organizationId/projects/:projectId/sources')
@UseGuards(PermissionGuard)
export class SourceController {
  constructor(private readonly sources: SourceService) {}

  @Get()
  @RequirePermission('source.read')
  list(
    @Req() request: AuthorizedRequest,
    @Param('projectId') projectId: string,
  ) {
    return this.sources.list(request.organizationId!, id(projectId));
  }

  @Post()
  @RequirePermission('source.write')
  create(
    @Req() request: AuthorizedRequest,
    @Param('projectId') projectId: string,
    @Body() body: unknown,
  ) {
    const input =
      body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
    if (
      typeof input.name !== 'string' ||
      !input.name.trim() ||
      input.name.trim().length > 120 ||
      (input.signatureRequired !== undefined &&
        typeof input.signatureRequired !== 'boolean')
    )
      throw new BadRequestException();
    return this.sources.create(
      request.organizationId!,
      id(projectId),
      actorFrom(request),
      input.name.trim(),
      input.signatureRequired !== false,
    );
  }

  @Post(':sourceId/rotate')
  @RequirePermission('source.write')
  rotate(
    @Req() request: AuthorizedRequest,
    @Param('projectId') projectId: string,
    @Param('sourceId') sourceId: string,
  ) {
    return this.sources.rotate(
      request.organizationId!,
      id(projectId),
      id(sourceId),
      actorFrom(request),
    );
  }

  @Delete(':sourceId/keys/:versionId')
  @RequirePermission('source.write')
  async revoke(
    @Req() request: AuthorizedRequest,
    @Param('projectId') projectId: string,
    @Param('sourceId') sourceId: string,
    @Param('versionId') versionId: string,
  ) {
    await this.sources.revoke(
      request.organizationId!,
      id(projectId),
      id(sourceId),
      id(versionId),
      actorFrom(request),
    );
    return { status: 'revoked' };
  }

  @Delete(':sourceId')
  @RequirePermission('source.write')
  async disable(
    @Req() request: AuthorizedRequest,
    @Param('projectId') projectId: string,
    @Param('sourceId') sourceId: string,
  ) {
    await this.sources.disable(
      request.organizationId!,
      id(projectId),
      id(sourceId),
      actorFrom(request),
    );
    return { status: 'disabled' };
  }
}
