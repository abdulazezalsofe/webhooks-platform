import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import { appendAudit } from '../../infrastructure/database/audit.js';
import { Database } from '../../infrastructure/database/database.js';
import {
  permits,
  type Permission,
} from '../authorization/domain/permissions.js';
import { keyVerifier } from '../identity/api-key-auth.service.js';

export const machineScopes: readonly Permission[] = [
  'project.read',
  'source.read',
  'source.write',
  'destination.read',
  'destination.write',
  'rule.read',
  'rule.write',
  'delivery.read',
  'replay.execute',
];

@Injectable()
export class ApiKeyService {
  constructor(private readonly database: Database) {}

  async list(organizationId: string) {
    return (
      await this.database.query<{
        id: string;
        project_id: string;
        prefix: string;
        scopes: string[];
        revoked_at: Date | null;
      }>(
        'SELECT id, project_id, prefix, scopes, revoked_at FROM api_keys WHERE organization_id = $1 ORDER BY created_at, id',
        [organizationId],
      )
    ).rows;
  }

  async create(
    organizationId: string,
    actorId: string,
    projectId: string,
    scopes: Permission[],
  ) {
    const id = randomUUID();
    const prefix = randomBytes(8).toString('hex');
    const secret = randomBytes(32).toString('base64url');
    await this.database.transaction(async (client) => {
      await client.query(
        'SELECT id FROM organizations WHERE id = $1 FOR UPDATE',
        [organizationId],
      );
      const member = await client.query<{ role: string }>(
        'SELECT role FROM memberships WHERE organization_id = $1 AND user_id = $2',
        [organizationId, actorId],
      );
      const role = member.rows[0]?.role;
      if (
        !role ||
        !permits(role, 'apiKey.manage') ||
        !scopes.length ||
        scopes.some(
          (scope) => !machineScopes.includes(scope) || !permits(role, scope),
        )
      )
        throw new ForbiddenException();
      const project = await client.query(
        "SELECT id FROM projects WHERE organization_id = $1 AND id = $2 AND status = 'active' FOR SHARE",
        [organizationId, projectId],
      );
      if (!project.rowCount) throw new NotFoundException();
      await client.query(
        'INSERT INTO api_keys (id, organization_id, project_id, prefix, verifier, scopes) VALUES ($1,$2,$3,$4,$5,$6)',
        [id, organizationId, projectId, prefix, keyVerifier(secret), scopes],
      );
      await appendAudit(client, organizationId, actorId, 'apiKey.create', id);
    });
    return { id, key: `whk_${prefix}.${secret}` };
  }

  async revoke(
    organizationId: string,
    actorId: string,
    id: string,
  ): Promise<void> {
    await this.database.transaction(async (client) => {
      await client.query(
        'SELECT id FROM organizations WHERE id = $1 FOR UPDATE',
        [organizationId],
      );
      const member = await client.query<{ role: string }>(
        'SELECT role FROM memberships WHERE organization_id = $1 AND user_id = $2',
        [organizationId, actorId],
      );
      if (!member.rows[0] || !permits(member.rows[0].role, 'apiKey.manage'))
        throw new ForbiddenException();
      const result = await client.query(
        'UPDATE api_keys SET revoked_at = now() WHERE organization_id = $1 AND id = $2 AND revoked_at IS NULL RETURNING id',
        [organizationId, id],
      );
      if (!result.rowCount) throw new NotFoundException();
      await appendAudit(client, organizationId, actorId, 'apiKey.revoke', id);
    });
  }
}
