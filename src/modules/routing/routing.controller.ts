import {
  BadRequestException,
  Body,
  Controller,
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
import { RoutingService } from './routing.service.js';

@Controller('v1/organizations/:organizationId/projects/:projectId/rules')
@UseGuards(PermissionGuard)
export class RoutingController {
  constructor(private readonly rules: RoutingService) {}
  @Get()
  @RequirePermission('rule.read')
  list(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
  ) {
    return this.rules.list(r.organizationId!, project);
  }
  @Post()
  @RequirePermission('rule.write')
  create(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Body() body: Record<string, unknown>,
  ) {
    if (
      !body ||
      typeof body.destinationId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        body.destinationId,
      ) ||
      typeof body.eventType !== 'string' ||
      !/^[A-Za-z0-9._:-]{1,128}$/.test(body.eventType)
    )
      throw new BadRequestException();
    return this.rules.create(
      r.organizationId!,
      project,
      body.destinationId,
      body.eventType,
      actorFrom(r),
    );
  }
  @Patch(':id')
  @RequirePermission('rule.write')
  async update(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: Record<string, unknown>,
  ) {
    if (!body || typeof body.enabled !== 'boolean')
      throw new BadRequestException();
    await this.rules.setEnabled(
      r.organizationId!,
      project,
      id,
      body.enabled,
      actorFrom(r),
    );
    return { enabled: body.enabled };
  }
}
