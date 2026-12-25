import {
  BadRequestException,
  Controller,
  HttpCode,
  NotFoundException,
  Post,
  Param,
  Req,
} from '@nestjs/common';
import { SourceService } from '../sources/source.service.js';
import { SignatureService } from './signature.service.js';
import { AcceptanceService } from './acceptance.service.js';
import type { CapturedRequest } from './ingress-capture.js';

function identity(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^[A-Za-z0-9._:-]{1,128}$/.test(value))
    throw new BadRequestException();
  return value;
}

@Controller('v1/ingest')
export class IngestionController {
  constructor(
    private readonly sources: SourceService,
    private readonly signatures: SignatureService,
    private readonly acceptance: AcceptanceService,
  ) {}

  @Post(':publicId')
  @HttpCode(202)
  async ingest(
    @Param('publicId') publicId: string,
    @Req() request: CapturedRequest,
  ) {
    if (!request.ingress) throw new BadRequestException();
    const source = await this.sources.resolveIngress(publicId);
    if (!source) throw new NotFoundException();
    const { raw, payload, receivedAt } = request.ingress;
    const signatureVersionId = await this.signatures.verify(
      source.organization_id,
      source.id,
      source.signature_required,
      request.headers,
      raw,
    );
    const requestKey = identity(request.headers['x-idempotency-key']);
    const providerEventId = identity(
      payload && typeof payload === 'object' && !Array.isArray(payload)
        ? (payload as Record<string, unknown>).event_id
        : undefined,
    );
    const eventType = identity(
      payload && typeof payload === 'object' && !Array.isArray(payload)
        ? (payload as Record<string, unknown>).type
        : undefined,
    );
    return this.acceptance.accept({
      organizationId: source.organization_id,
      projectId: source.project_id,
      sourceId: source.id,
      signatureVersionId,
      raw,
      receivedAt,
      requestKey,
      providerEventId,
      eventType,
    });
  }
}
