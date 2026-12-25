import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';
import { appendAudit } from '../../infrastructure/database/audit.js';
import {
  authorizeProjectMutation,
  type Actor,
} from '../authorization/project-authorization.js';

@Injectable()
export class RoutingService {
  constructor(private readonly db: Database) {}
  async list(org: string, project: string) {
    return (
      await this.db.query(
        'SELECT id,destination_id,event_type,enabled FROM routing_rules WHERE organization_id=$1 AND project_id=$2 ORDER BY created_at,id',
        [org, project],
      )
    ).rows;
  }
  async create(
    org: string,
    project: string,
    destination: string,
    eventType: string,
    actor: Actor,
  ) {
    return this.db.transaction(async (c) => {
      await authorizeProjectMutation(c, org, project, actor, 'rule.write');
      const target = await c.query(
        "SELECT id FROM destinations WHERE organization_id=$1 AND project_id=$2 AND id=$3 AND status='active' FOR SHARE",
        [org, project, destination],
      );
      if (!target.rowCount) throw new NotFoundException();
      const id = randomUUID();
      const row = await c.query(
        'INSERT INTO routing_rules(id,organization_id,project_id,destination_id,event_type) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id',
        [id, org, project, destination, eventType],
      );
      if (!row.rowCount) throw new ConflictException();
      await appendAudit(c, org, actor.id, 'rule.create', id, actor.type);
      return { id };
    });
  }
  async setEnabled(
    org: string,
    project: string,
    id: string,
    enabled: boolean,
    actor: Actor,
  ) {
    await this.db.transaction(async (c) => {
      await authorizeProjectMutation(c, org, project, actor, 'rule.write');
      const row = await c.query(
        'UPDATE routing_rules SET enabled=$1 WHERE organization_id=$2 AND project_id=$3 AND id=$4 RETURNING id',
        [enabled, org, project, id],
      );
      if (!row.rowCount) throw new NotFoundException();
      await appendAudit(
        c,
        org,
        actor.id,
        enabled ? 'rule.enable' : 'rule.disable',
        id,
        actor.type,
      );
    });
  }
}
