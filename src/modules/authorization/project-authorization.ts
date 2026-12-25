import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { permits, type Permission } from './domain/permissions.js';
import type { AuthorizedRequest } from './permission.guard.js';

export interface Actor {
  id: string;
  type: 'user' | 'api_key';
}

export function actorFrom(request: AuthorizedRequest): Actor {
  if (request.apiKey) return { id: request.apiKey.id, type: 'api_key' };
  if (request.principal) return { id: request.principal.userId, type: 'user' };
  throw new ForbiddenException();
}

// Mutations lock the organization and recheck the current actor and project in the transaction.
export async function authorizeProjectMutation(
  client: PoolClient,
  organizationId: string,
  projectId: string,
  actor: Actor,
  permission: Permission,
): Promise<void> {
  await client.query('SELECT id FROM organizations WHERE id = $1 FOR UPDATE', [
    organizationId,
  ]);
  if (actor.type === 'user') {
    const member = await client.query<{ role: string }>(
      'SELECT role FROM memberships WHERE organization_id = $1 AND user_id = $2',
      [organizationId, actor.id],
    );
    if (!member.rows[0] || !permits(member.rows[0].role, permission))
      throw new ForbiddenException();
  } else {
    const key = await client.query<{ scopes: string[] }>(
      'SELECT scopes FROM api_keys WHERE organization_id = $1 AND project_id = $2 AND id = $3 AND revoked_at IS NULL',
      [organizationId, projectId, actor.id],
    );
    if (!key.rows[0]?.scopes.includes(permission))
      throw new ForbiddenException();
  }
  const project = await client.query(
    "SELECT id FROM projects WHERE organization_id = $1 AND id = $2 AND status = 'active' FOR SHARE",
    [organizationId, projectId],
  );
  if (!project.rowCount) throw new NotFoundException();
}
