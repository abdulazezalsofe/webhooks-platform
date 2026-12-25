import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../database/database.js';

export interface OutboxClaim {
  id: string;
  organization_id: string;
  message_type: string;
  schema_version: number;
  event_id: string | null;
  delivery_id: string | null;
  lease_token: string;
}

@Injectable()
export class OutboxRepository {
  constructor(private readonly database: Database) {}

  async claim(limit = 10): Promise<OutboxClaim[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100)
      throw new Error('Invalid claim limit');
    const token = randomUUID();
    return (
      await this.database.query<OutboxClaim>(
        `
      WITH due AS (
        SELECT id FROM outbox_messages WHERE published_at IS NULL AND quarantined_at IS NULL
          AND available_at <= now() AND (lease_until IS NULL OR lease_until <= now())
        ORDER BY available_at, created_at, id FOR UPDATE SKIP LOCKED LIMIT $1
      ) UPDATE outbox_messages o SET lease_token=$2, lease_until=now()+interval '30 seconds'
        FROM due WHERE o.id=due.id RETURNING o.*`,
        [limit, token],
      )
    ).rows;
  }

  async acknowledge(id: string, token: string): Promise<boolean> {
    return !!(
      await this.database.query(
        'UPDATE outbox_messages SET published_at=now(), lease_token=NULL, lease_until=NULL WHERE id=$1 AND lease_token=$2 AND lease_until>now() AND published_at IS NULL AND quarantined_at IS NULL',
        [id, token],
      )
    ).rowCount;
  }

  async release(
    id: string,
    token: string,
    quarantine = false,
  ): Promise<boolean> {
    return !!(
      await this.database.query(
        `UPDATE outbox_messages SET lease_token=NULL, lease_until=NULL,
      available_at=now()+interval '5 seconds', quarantined_at=CASE WHEN $3 THEN now() ELSE quarantined_at END
      WHERE id=$1 AND lease_token=$2 AND lease_until>now() AND published_at IS NULL`,
        [id, token, quarantine],
      )
    ).rowCount;
  }
}

export function validSignal(row: OutboxClaim): boolean {
  return (
    row.schema_version === 1 &&
    ((row.message_type === 'event.accepted' &&
      !!row.event_id &&
      !row.delivery_id) ||
      (row.message_type === 'delivery.ready' &&
        !!row.delivery_id &&
        !row.event_id))
  );
}
