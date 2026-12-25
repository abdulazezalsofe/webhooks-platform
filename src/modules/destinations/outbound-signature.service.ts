import { Injectable } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { DestinationService } from './destination.service.js';

export function signBytes(bytes: Buffer, key: Buffer): string {
  return 'sha256=' + createHmac('sha256', key).update(bytes).digest('hex');
}
@Injectable()
export class OutboundSignatureService {
  constructor(private readonly destinations: DestinationService) {}
  async sign(
    org: string,
    destination: string,
    version: string,
    bytes: Buffer,
  ): Promise<string | undefined> {
    const secret = await this.destinations.signingMaterial(
      org,
      destination,
      version,
    );
    if (!secret) return undefined;
    try {
      return signBytes(bytes, secret);
    } finally {
      secret.fill(0);
    }
  }
}
