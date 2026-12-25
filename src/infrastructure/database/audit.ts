import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';

export async function appendAudit(
  client: PoolClient,
  organizationId: string,
  actorId: string,
  action: string,
  resourceId: string,
  actorType: 'user' | 'api_key' = 'user',
): Promise<void> {
  await client.query(
    'INSERT INTO audit_records (id, organization_id, actor_id, action, resource_id, actor_type) VALUES ($1, $2, $3, $4, $5, $6)',
    [randomUUID(), organizationId, actorId, action, resourceId, actorType],
  );
}
