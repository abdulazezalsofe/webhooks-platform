import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';
import type { WorkSignal } from '../../infrastructure/queue/outbox-relay.js';

@Injectable()
export class FanoutService {
  constructor(private readonly db: Database) {}
  async process(signal: WorkSignal): Promise<void> {
    if (signal.version !== 1 || !signal.eventId || signal.deliveryId)
      throw new Error('Invalid event signal');
    await this.db.transaction(async (c) => {
      const message = await c.query(
        "SELECT id FROM outbox_messages WHERE id=$1 AND organization_id=$2 AND event_id=$3 AND message_type='event.accepted' AND schema_version=1 AND quarantined_at IS NULL",
        [signal.outboxId, signal.organizationId, signal.eventId],
      );
      if (!message.rowCount) throw new Error('Unknown event signal');
      const event = await c.query<{
        project_id: string;
        event_type: string | null;
        routed_at: Date | null;
      }>(
        'SELECT project_id,event_type,routed_at FROM events WHERE organization_id=$1 AND id=$2 FOR UPDATE',
        [signal.organizationId, signal.eventId],
      );
      if (!event.rowCount || event.rows[0].routed_at) return;
      const { project_id: project, event_type: type } = event.rows[0];
      const matches = await c.query<{ id: string; current_version_id: string }>(
        `
        SELECT DISTINCT d.id,d.current_version_id FROM routing_rules r JOIN destinations d
          ON d.organization_id=r.organization_id AND d.project_id=r.project_id AND d.id=r.destination_id
        WHERE r.organization_id=$1 AND r.project_id=$2 AND r.event_type=$3 AND r.enabled
          AND d.status='active' AND d.current_version_id IS NOT NULL ORDER BY d.id`,
        [signal.organizationId, project, type],
      );
      for (const dest of matches.rows) {
        const delivery = randomUUID();
        const inserted = await c.query(
          `INSERT INTO deliveries(id,organization_id,project_id,event_id,destination_id,config_version_id)
          VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING id`,
          [
            delivery,
            signal.organizationId,
            project,
            signal.eventId,
            dest.id,
            dest.current_version_id,
          ],
        );
        if (inserted.rowCount)
          await c.query(
            "INSERT INTO outbox_messages(id,organization_id,message_type,delivery_id) VALUES ($1,$2,'delivery.ready',$3)",
            [randomUUID(), signal.organizationId, delivery],
          );
      }
      await c.query(
        'UPDATE events SET routed_at=now() WHERE organization_id=$1 AND id=$2',
        [signal.organizationId, signal.eventId],
      );
    });
  }
}
