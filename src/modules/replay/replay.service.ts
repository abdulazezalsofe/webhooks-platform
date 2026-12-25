import {
  ConflictException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { Database } from '../../infrastructure/database/database.js';
import { appendAudit } from '../../infrastructure/database/audit.js';
import {
  authorizeProjectMutation,
  type Actor,
} from '../authorization/project-authorization.js';

export type Selection =
  | { kind: 'single'; deliveryId: string }
  | { kind: 'batch'; from: string; until: string };
type Item = {
  id: string;
  destination_id: string;
  config_version_id: string | null;
};
const digest = (value: unknown) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');

@Injectable()
export class ReplayService {
  constructor(private readonly db: Database) {}

  private async select(
    c: PoolClient,
    org: string,
    project: string,
    selection: Selection,
  ): Promise<Item[]> {
    const rows = await c.query<Item>(
      `SELECT d.id,d.destination_id,t.current_version_id AS config_version_id
      FROM deliveries d JOIN destinations t ON t.organization_id=d.organization_id AND t.id=d.destination_id
      WHERE d.organization_id=$1 AND d.project_id=$2
        AND (($3::uuid IS NOT NULL AND d.id=$3 AND d.status IN ('succeeded','failed_final','dlq'))
          OR ($3::uuid IS NULL AND d.status IN ('failed_final','dlq') AND d.created_at >= $4 AND d.created_at < $5))
      ORDER BY d.created_at,d.id LIMIT 101`,
      [
        org,
        project,
        selection.kind === 'single' ? selection.deliveryId : null,
        selection.kind === 'batch' ? selection.from : null,
        selection.kind === 'batch' ? selection.until : null,
      ],
    );
    if (rows.rowCount! > 100)
      throw new ConflictException('Selection exceeds 100 items');
    if (selection.kind === 'single' && !rows.rowCount)
      throw new NotFoundException();
    return rows.rows;
  }
  async preview(
    org: string,
    project: string,
    actor: Actor,
    selection: Selection,
  ) {
    return this.db.transaction(async (c) => {
      await authorizeProjectMutation(c, org, project, actor, 'replay.execute');
      const items = await this.select(c, org, project, selection);
      return { fingerprint: digest([selection, items]), items };
    });
  }
  async request(
    org: string,
    project: string,
    actor: Actor,
    selection: Selection,
    key: string,
    fingerprint: string,
    reason: string,
  ) {
    const requestFingerprint = digest([
      project,
      selection,
      fingerprint,
      reason,
    ]);
    const id = await this.db.transaction(async (c) => {
      await authorizeProjectMutation(c, org, project, actor, 'replay.execute');
      await c.query(
        'DELETE FROM replay_request_keys WHERE organization_id=$1 AND actor_id=$2 AND actor_type=$3 AND request_key=$4 AND expires_at<=now()',
        [org, actor.id, actor.type, key],
      );
      const prior = await c.query<{ id: string; fingerprint: string }>(
        `SELECT r.id,r.fingerprint FROM replay_request_keys k JOIN replay_requests r ON r.id=k.request_id
        WHERE k.organization_id=$1 AND k.actor_id=$2 AND k.actor_type=$3 AND k.request_key=$4`,
        [org, actor.id, actor.type, key],
      );
      if (prior.rowCount) {
        if (prior.rows[0].fingerprint !== requestFingerprint)
          throw new ConflictException();
        return prior.rows[0].id;
      }
      const items = await this.select(c, org, project, selection);
      if (digest([selection, items]) !== fingerprint)
        throw new ConflictException('Preview changed');
      if (selection.kind === 'batch') {
        const rate = await c.query<{ n: number }>(
          "SELECT count(*)::int n FROM replay_requests WHERE organization_id=$1 AND kind='batch' AND created_at>now()-interval '1 minute'",
          [org],
        );
        if (rate.rows[0].n >= 5)
          throw new HttpException('Replay rate exceeded', 429);
      }
      const requestId = randomUUID();
      await c.query(
        'INSERT INTO replay_requests(id,organization_id,project_id,actor_id,actor_type,reason,fingerprint,kind) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [
          requestId,
          org,
          project,
          actor.id,
          actor.type,
          reason,
          requestFingerprint,
          selection.kind,
        ],
      );
      for (const item of items) {
        if (!item.config_version_id)
          throw new ConflictException('Destination configuration unavailable');
        await c.query(
          'INSERT INTO replay_items(organization_id,request_id,original_id,config_version_id,destination_id) VALUES ($1,$2,$3,$4,$5)',
          [
            org,
            requestId,
            item.id,
            item.config_version_id,
            item.destination_id,
          ],
        );
      }
      await c.query(
        "INSERT INTO replay_request_keys(organization_id,actor_id,actor_type,request_key,request_id,expires_at) VALUES ($1,$2,$3,$4,$5,now()+interval '24 hours')",
        [org, actor.id, actor.type, key, requestId],
      );
      await appendAudit(
        c,
        org,
        actor.id,
        'replay.request',
        requestId,
        actor.type,
      );
      return requestId;
    });
    return this.resume(org, project, id, actor);
  }
  async resume(org: string, project: string, request: string, actor: Actor) {
    // Each item commits independently so a retry can resume after a process crash.
    for (;;) {
      const processed = await this.db.transaction(async (c) => {
        await authorizeProjectMutation(
          c,
          org,
          project,
          actor,
          'replay.execute',
        );
        const operation = await c.query<{ status: string }>(
          'SELECT status FROM replay_requests WHERE organization_id=$1 AND project_id=$2 AND id=$3 FOR UPDATE',
          [org, project, request],
        );
        if (!operation.rowCount) throw new NotFoundException();
        if (operation.rows[0].status !== 'processing') return false;
        const item = await c.query<{
          original_id: string;
          config_version_id: string;
          destination_id: string;
        }>(
          "SELECT original_id,config_version_id,destination_id FROM replay_items WHERE request_id=$1 AND status='pending' ORDER BY original_id LIMIT 1 FOR UPDATE",
          [request],
        );
        if (!item.rowCount) {
          await c.query(
            "UPDATE replay_requests SET status='completed' WHERE id=$1",
            [request],
          );
          return false;
        }
        const i = item.rows[0];
        const eligible = await c.query<{ event_id: string }>(
          `SELECT d.event_id FROM deliveries d
          JOIN events e ON e.organization_id=d.organization_id AND e.id=d.event_id
          JOIN destinations t ON t.organization_id=d.organization_id AND t.id=d.destination_id
          JOIN destination_versions v ON v.organization_id=d.organization_id AND v.destination_id=d.destination_id AND v.id=$4
          JOIN destination_secret_versions k ON k.organization_id=v.organization_id AND k.destination_id=v.destination_id AND k.id=v.secret_version_id
          WHERE d.organization_id=$1 AND d.project_id=$2 AND d.id=$3 AND d.status IN ('succeeded','failed_final','dlq')
            AND e.payload IS NOT NULL AND e.received_at>now()-interval '30 days' AND t.status='active'
            AND (k.status='active' OR (k.status='overlap' AND k.valid_until>now()))`,
          [org, project, i.original_id, i.config_version_id],
        );
        if (!eligible.rowCount) {
          await c.query(
            "UPDATE replay_items SET status='rejected',error_code='unavailable' WHERE request_id=$1 AND original_id=$2",
            [request, i.original_id],
          );
          await appendAudit(
            c,
            org,
            actor.id,
            'replay.item.reject',
            i.original_id,
            actor.type,
          );
        } else {
          const delivery = randomUUID();
          await c.query(
            `INSERT INTO deliveries(id,organization_id,project_id,event_id,destination_id,config_version_id,replay_of,replay_request_id)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
            [
              delivery,
              org,
              project,
              eligible.rows[0].event_id,
              i.destination_id,
              i.config_version_id,
              i.original_id,
              request,
            ],
          );
          await c.query(
            "INSERT INTO outbox_messages(id,organization_id,message_type,delivery_id) VALUES ($1,$2,'delivery.ready',$3)",
            [randomUUID(), org, delivery],
          );
          await c.query(
            "UPDATE replay_items SET status='created',new_delivery_id=$1 WHERE request_id=$2 AND original_id=$3",
            [delivery, request, i.original_id],
          );
          await appendAudit(
            c,
            org,
            actor.id,
            'replay.delivery.create',
            delivery,
            actor.type,
          );
        }
        return true;
      });
      if (!processed) break;
    }
    return {
      requestId: request,
      ...(
        await this.db.query(
          'SELECT status FROM replay_requests WHERE organization_id=$1 AND id=$2',
          [org, request],
        )
      ).rows[0],
      items: (
        await this.db.query<{ original_id: string; new_delivery_id: string | null; status: string; error_code: string | null }>(
          'SELECT original_id,new_delivery_id,status,error_code FROM replay_items WHERE organization_id=$1 AND request_id=$2 ORDER BY original_id',
          [org, request],
        )
      ).rows,
    };
  }
  async cancel(org: string, project: string, request: string, actor: Actor) {
    await this.db.transaction(async (c) => {
      await authorizeProjectMutation(c, org, project, actor, 'replay.execute');
      const row = await c.query(
        "UPDATE replay_requests SET status='cancelled' WHERE organization_id=$1 AND project_id=$2 AND id=$3 AND status='processing' RETURNING id",
        [org, project, request],
      );
      if (!row.rowCount) throw new ConflictException();
      await c.query(
        "UPDATE replay_items SET status='cancelled',error_code='cancelled' WHERE request_id=$1 AND status='pending'",
        [request],
      );
      await appendAudit(c, org, actor.id, 'replay.cancel', request, actor.type);
    });
  }
}
