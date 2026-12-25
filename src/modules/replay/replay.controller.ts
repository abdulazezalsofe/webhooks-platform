import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Param,
  ParseUUIDPipe,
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
import { ReplayService, type Selection } from './replay.service.js';

function selection(value: unknown): Selection {
  if (!value || typeof value !== 'object') throw new BadRequestException();
  const v = value as Record<string, unknown>;
  if (
    v.kind === 'single' &&
    typeof v.deliveryId === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      v.deliveryId,
    )
  )
    return { kind: 'single', deliveryId: v.deliveryId.toLowerCase() };
  if (
    v.kind === 'batch' &&
    typeof v.from === 'string' &&
    typeof v.until === 'string'
  ) {
    const from = Date.parse(v.from),
      until = Date.parse(v.until);
    if (Number.isFinite(from) && Number.isFinite(until) && from < until)
      return {
        kind: 'batch',
        from: new Date(from).toISOString(),
        until: new Date(until).toISOString(),
      };
  }
  throw new BadRequestException();
}
@Controller('v1/organizations/:organizationId/projects/:projectId/replays')
@UseGuards(PermissionGuard)
@RequirePermission('replay.execute')
export class ReplayController {
  constructor(private readonly replay: ReplayService) {}
  @Post('preview')
  preview(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Body() body: unknown,
  ) {
    return this.replay.preview(
      r.organizationId!,
      project,
      actorFrom(r),
      selection(body),
    );
  }
  @Post()
  request(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Headers('x-idempotency-key') key: string,
    @Body() body: Record<string, unknown>,
  ) {
    if (
      !body ||
      typeof key !== 'string' ||
      !/^[A-Za-z0-9._:-]{1,128}$/.test(key) ||
      typeof body.fingerprint !== 'string' ||
      !/^[a-f0-9]{64}$/.test(body.fingerprint) ||
      typeof body.reason !== 'string' ||
      !body.reason.trim() ||
      body.reason.trim().length > 256
    )
      throw new BadRequestException();
    return this.replay.request(
      r.organizationId!,
      project,
      actorFrom(r),
      selection(body.selection),
      key,
      body.fingerprint,
      body.reason.trim(),
    );
  }
  @Post(':id/resume')
  resume(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.replay.resume(r.organizationId!, project, id, actorFrom(r));
  }
  @Post(':id/cancel')
  async cancel(
    @Req() r: AuthorizedRequest,
    @Param('projectId', ParseUUIDPipe) project: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.replay.cancel(r.organizationId!, project, id, actorFrom(r));
    return { status: 'cancelled' };
  }
}
