import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../database/database.js';

@Injectable()
export class ReconciliationRepository {
  constructor(private readonly database: Database) {}

  async repairDeliveries(limit = 100): Promise<number> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000)
      throw new Error('Invalid repair limit');
    return this.database.transaction(async (client) => {
      const deliveries = await client.query<{
        id: string;
        organization_id: string;
      }>(
        `
        SELECT d.id,d.organization_id FROM deliveries d
        WHERE ((d.status IN ('pending','retry_wait') AND d.next_attempt_at<=now())
          OR (d.status='processing' AND d.lease_until<=now()))
          AND d.created_at<now()-interval '60 seconds'
          AND NOT EXISTS (SELECT 1 FROM outbox_messages o WHERE o.delivery_id=d.id
            AND o.quarantined_at IS NULL AND (o.published_at IS NULL OR o.created_at>now()-interval '60 seconds'))
        ORDER BY d.next_attempt_at,d.id FOR UPDATE OF d SKIP LOCKED LIMIT $1`,
        [limit],
      );
      for (const delivery of deliveries.rows)
        await client.query(
          "INSERT INTO outbox_messages(id,organization_id,message_type,delivery_id,repair_reason) VALUES ($1,$2,'delivery.ready',$3,'uncompleted')",
          [randomUUID(), delivery.organization_id, delivery.id],
        );
      return deliveries.rowCount ?? 0;
    });
  }

  async repairEvents(limit = 100): Promise<number> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000)
      throw new Error('Invalid repair limit');
    return this.database.transaction(async (client) => {
      const events = await client.query<{
        id: string;
        organization_id: string;
      }>(
        `
        SELECT e.id,e.organization_id FROM events e
        WHERE e.routed_at IS NULL AND e.created_at < now()-interval '60 seconds'
          AND NOT EXISTS (SELECT 1 FROM outbox_messages o WHERE o.event_id=e.id
            AND o.quarantined_at IS NULL AND (o.published_at IS NULL OR o.created_at > now()-interval '60 seconds'))
        ORDER BY e.created_at,e.id FOR UPDATE OF e SKIP LOCKED LIMIT $1`,
        [limit],
      );
      for (const event of events.rows)
        await client.query(
          "INSERT INTO outbox_messages(id,organization_id,message_type,event_id,repair_reason) VALUES ($1,$2,'event.accepted',$3,'unrouted')",
          [randomUUID(), event.organization_id, event.id],
        );
      return events.rowCount ?? 0;
    });
  }
}
