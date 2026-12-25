import {
  BadRequestException,
  Body,
  Controller,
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
import { ProjectService } from './project.service.js';

function projectId(value: string): string {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  )
    throw new BadRequestException();
  return value.toLowerCase();
}
function input(body: unknown): { name?: string; disable: boolean } {
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw new BadRequestException();
  const value = body as Record<string, unknown>;
  if (
    value.name !== undefined &&
    (typeof value.name !== 'string' ||
      !value.name.trim() ||
      value.name.trim().length > 120)
  )
    throw new BadRequestException();
  if (value.status !== undefined && value.status !== 'disabled')
    throw new BadRequestException();
  return {
    name: typeof value.name === 'string' ? value.name.trim() : undefined,
    disable: value.status === 'disabled',
  };
}

@Controller('v1/organizations/:organizationId/projects')
@UseGuards(PermissionGuard)
export class ProjectController {
  constructor(private readonly projects: ProjectService) {}

  @Get()
  @RequirePermission('project.read')
  list(@Req() request: AuthorizedRequest) {
    return this.projects.list(request.organizationId!);
  }

  @Get(':projectId')
  @RequirePermission('project.read')
  get(@Req() request: AuthorizedRequest, @Param('projectId') id: string) {
    return this.projects.get(request.organizationId!, projectId(id));
  }

  @Post()
  @RequirePermission('project.write')
  create(@Req() request: AuthorizedRequest, @Body() body: unknown) {
    const value = input(body);
    if (!value.name || value.disable || !request.principal)
      throw new BadRequestException();
    return this.projects.change(
      request.organizationId!,
      request.principal.userId,
      value.name,
    );
  }

  @Patch(':projectId')
  @RequirePermission('project.write')
  update(
    @Req() request: AuthorizedRequest,
    @Param('projectId') id: string,
    @Body() body: unknown,
  ) {
    const value = input(body);
    if ((!value.name && !value.disable) || !request.principal)
      throw new BadRequestException();
    return this.projects.change(
      request.organizationId!,
      request.principal.userId,
      value.name,
      projectId(id),
      value.disable,
    );
  }
}
