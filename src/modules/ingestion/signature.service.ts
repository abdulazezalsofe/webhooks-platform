import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { SourceService } from '../sources/source.service.js';
import type { IncomingHttpHeaders } from 'node:http';

export function matchesSignature(
  raw: Buffer,
  secret: Buffer,
  signature: string,
): boolean {
  if (!/^sha256=[0-9a-f]{64}$/.test(signature)) return false;
  const expected = createHmac('sha256', secret).update(raw).digest();
  const actual = Buffer.from(signature.slice(7), 'hex');
  return timingSafeEqual(expected, actual);
}

@Injectable()
export class SignatureService {
  constructor(private readonly sources: SourceService) {}

  async verify(
    organizationId: string,
    sourceId: string,
    required: boolean,
    headers: IncomingHttpHeaders,
    raw: Buffer,
  ): Promise<string | undefined> {
    const keyId = headers['x-webhooks-key-id'];
    const signature = headers['x-webhooks-signature'];
    if (!required && keyId === undefined && signature === undefined)
      return undefined;
    if (
      typeof keyId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        keyId,
      ) ||
      typeof signature !== 'string' ||
      !/^sha256=[0-9a-f]{64}$/.test(signature)
    )
      throw new UnauthorizedException();
    const secret = await this.sources.verificationMaterial(
      organizationId,
      sourceId,
      keyId.toLowerCase(),
    );
    if (!secret) throw new UnauthorizedException();
    try {
      if (!matchesSignature(raw, secret, signature))
        throw new UnauthorizedException();
      return keyId.toLowerCase();
    } finally {
      secret.fill(0);
    }
  }
}
