import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';
import { appendAudit } from '../../infrastructure/database/audit.js';
import { permits } from '../authorization/domain/permissions.js';

@Injectable()
export class ProjectService {
  constructor(private readonly database: Database) {}

  async list(organizationId: string) {
    return (
      await this.database.query<{ id: string; name: string; status: string }>(
        'SELECT id, name, status FROM projects WHERE organization_id = $1 ORDER BY created_at, id',
        [organizationId],
      )
    ).rows;
  }

  async get(organizationId: string, id: string) {
    const result = await this.database.query<{
      id: string;
      name: string;
      status: string;
    }>(
      'SELECT id, name, status FROM projects WHERE organization_id = $1 AND id = $2',
      [organizationId, id],
    );
    if (!result.rowCount) throw new NotFoundException();
    return result.rows[0];
  }

  async change(
    organizationId: string,
    actorId: string,
    name: string | undefined,
    id?: string,
    disable = false,
  ) {
    return this.database.transaction(async (client) => {
      await client.query(
        'SELECT id FROM organizations WHERE id = $1 FOR UPDATE',
        [organizationId],
      );
      const member = await client.query<{ role: string }>(
        'SELECT role FROM memberships WHERE organization_id = $1 AND user_id = $2',
        [organizationId, actorId],
      );
      if (!member.rows[0] || !permits(member.rows[0].role, 'project.write'))
        throw new ForbiddenException();
      const projectId = id ?? randomUUID();
      if (!id) {
        await client.query(
          'INSERT INTO projects (id, organization_id, name) VALUES ($1,$2,$3)',
          [projectId, organizationId, name],
        );
      } else {
        const result = await client.query(
          `UPDATE projects SET name = coalesce($3, name), status = CASE WHEN $4 THEN 'disabled' ELSE status END WHERE organization_id = $1 AND id = $2 RETURNING id`,
          [organizationId, id, name ?? null, disable],
        );
        if (!result.rowCount) throw new NotFoundException();
        if (disable)
          await client.query(
            'UPDATE api_keys SET revoked_at = now() WHERE organization_id = $1 AND project_id = $2 AND revoked_at IS NULL',
            [organizationId, id],
          );
      }
      await appendAudit(
        client,
        organizationId,
        actorId,
        !id ? 'project.create' : disable ? 'project.disable' : 'project.update',
        projectId,
      );
      return { id: projectId };
    });
  }
}
