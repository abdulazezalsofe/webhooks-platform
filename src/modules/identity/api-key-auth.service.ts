import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';

export interface KeyPrincipal {
  id: string;
  organizationId: string;
  projectId: string;
  scopes: string[];
}

export const keyVerifier = (secret: string) =>
  createHash('sha256').update(secret).digest('hex');

@Injectable()
export class ApiKeyAuthService {
  constructor(private readonly database: Database) {}

  async authenticate(header: string): Promise<KeyPrincipal> {
    const match = /^Bearer whk_([0-9a-f]{16})\.([A-Za-z0-9_-]{43})$/.exec(
      header,
    );
    if (!match) throw new UnauthorizedException();
    const result = await this.database.query<{
      id: string;
      organization_id: string;
      project_id: string;
      verifier: string;
      scopes: string[];
    }>(
      `
      SELECT k.id, k.organization_id, k.project_id, k.verifier, k.scopes FROM api_keys k
      JOIN projects p ON p.organization_id = k.organization_id AND p.id = k.project_id
      WHERE k.prefix = $1 AND k.revoked_at IS NULL AND p.status = 'active'`,
      [match[1]],
    );
    const key = result.rows[0];
    if (
      !key ||
      !/^[0-9a-f]{64}$/.test(key.verifier) ||
      !timingSafeEqual(
        Buffer.from(keyVerifier(match[2]), 'hex'),
        Buffer.from(key.verifier, 'hex'),
      )
    )
      throw new UnauthorizedException();
    return {
      id: key.id,
      organizationId: key.organization_id,
      projectId: key.project_id,
      scopes: key.scopes,
    };
  }
}
