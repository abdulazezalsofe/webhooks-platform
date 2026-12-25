import { Injectable } from '@nestjs/common';
import { randomUUID, randomInt } from 'node:crypto';
import type { PoolClient } from 'pg';
import { Database } from '../../infrastructure/database/database.js';
import {
  postPinned,
  TransportError,
  type PinnedRequest,
} from '../../infrastructure/http/pinned-http.js';
import type { WorkSignal } from '../../infrastructure/queue/outbox-relay.js';
import { OutboundSignatureService } from '../destinations/outbound-signature.service.js';
import {
  maxAgeMs,
  maxAttempts,
  retryDecision,
  type Outcome,
} from './domain/retry-policy.js';

interface DeliveryRow {
  id: string;
  organization_id: string;
  status: string;
  attempt_count: number;
  created_at: Date;
  lease_token: string | null;
  lease_until: Date | null;
  next_attempt_at: Date;
  destination_id: string;
  url: string;
  headers: Record<string, string>;
  secret_version_id: string;
  payload: Buffer | null;
}
export interface DeliveryClaim {
  row: DeliveryRow;
  token: string;
  attempt: number;
}

@Injectable()
export class DeliveryTransport {
  send(input: PinnedRequest) {
    return postPinned(input);
  }
}

@Injectable()
export class DeliveryExecutor {
  constructor(
    private readonly db: Database,
    private readonly signer: OutboundSignatureService,
    private readonly transport: DeliveryTransport,
  ) {}

  async claim(signal: WorkSignal): Promise<DeliveryClaim | undefined> {
    if (signal.version !== 1 || !signal.deliveryId || signal.eventId)
      throw new Error('Invalid delivery signal');
    return this.db.transaction(async (c) => {
      const message = await c.query(
        "SELECT id FROM outbox_messages WHERE id=$1 AND organization_id=$2 AND delivery_id=$3 AND message_type='delivery.ready' AND schema_version=1 AND quarantined_at IS NULL",
        [signal.outboxId, signal.organizationId, signal.deliveryId],
      );
      if (!message.rowCount) throw new Error('Unknown delivery signal');
      const result = await c.query<DeliveryRow>(
        `SELECT d.*,v.url,v.headers,v.secret_version_id,e.payload FROM deliveries d
        JOIN destination_versions v ON v.organization_id=d.organization_id AND v.destination_id=d.destination_id AND v.id=d.config_version_id
        JOIN events e ON e.organization_id=d.organization_id AND e.id=d.event_id
        WHERE d.organization_id=$1 AND d.id=$2 FOR UPDATE OF d`,
        [signal.organizationId, signal.deliveryId],
      );
      const row = result.rows[0];
      if (!row || ['succeeded', 'failed_final', 'dlq'].includes(row.status))
        return undefined;
      const now = Date.now();
      if (row.status === 'processing') {
        if (row.lease_until && row.lease_until.getTime() > now)
          return undefined;
        await this.finishLocked(
          c,
          row,
          { error: 'unknown', latencyMs: 0 },
          now,
        );
        return undefined;
      }
      if (row.next_attempt_at.getTime() > now) return undefined;
      if (
        row.attempt_count >= maxAttempts ||
        now - row.created_at.getTime() >= maxAgeMs
      ) {
        await c.query(
          "UPDATE deliveries SET status='dlq',lease_token=NULL,lease_until=NULL WHERE id=$1",
          [row.id],
        );
        return undefined;
      }
      const token = randomUUID(),
        attempt = row.attempt_count + 1;
      await c.query(
        "UPDATE deliveries SET status='processing',attempt_count=$1,lease_token=$2,lease_until=now()+interval '45 seconds' WHERE id=$3",
        [attempt, token, row.id],
      );
      await c.query(
        "INSERT INTO delivery_attempt_evidence(organization_id,delivery_id,attempt_no,stage) VALUES ($1,$2,$3,'start')",
        [row.organization_id, row.id, attempt],
      );
      return { row, token, attempt };
    });
  }

  private async finishLocked(
    c: PoolClient,
    row: DeliveryRow,
    outcome: Outcome,
    now: number,
  ) {
    const decision = retryDecision(
      outcome,
      row.attempt_count,
      now - row.created_at.getTime(),
      now,
      () => randomInt(0, 1000000) / 1000000,
    );
    await c.query(
      "INSERT INTO delivery_attempt_evidence(organization_id,delivery_id,attempt_no,stage,status_code,error_class,latency_ms,outcome) VALUES ($1,$2,$3,'result',$4,$5,$6,$7) ON CONFLICT DO NOTHING",
      [
        row.organization_id,
        row.id,
        row.attempt_count,
        outcome.status ?? null,
        outcome.error ?? null,
        outcome.latencyMs,
        decision.state,
      ],
    );
    const delay = decision.state === 'retry_wait' ? decision.delayMs : 0;
    await c.query(
      "UPDATE deliveries SET status=$1,lease_token=NULL,lease_until=NULL,next_attempt_at=now()+$2*interval '1 millisecond' WHERE id=$3",
      [decision.state, delay, row.id],
    );
    if (decision.state === 'retry_wait')
      await c.query(
        "INSERT INTO outbox_messages(id,organization_id,message_type,delivery_id,available_at) VALUES ($1,$2,'delivery.ready',$3,now()+$4*interval '1 millisecond')",
        [randomUUID(), row.organization_id, row.id, delay],
      );
  }

  async complete(claim: DeliveryClaim, outcome: Outcome): Promise<boolean> {
    return this.db.transaction(async (c) => {
      const result = await c.query<DeliveryRow>(
        "SELECT * FROM deliveries WHERE organization_id=$1 AND id=$2 AND status='processing' AND lease_token=$3 AND lease_until>now() FOR UPDATE",
        [claim.row.organization_id, claim.row.id, claim.token],
      );
      if (!result.rowCount || result.rows[0].attempt_count !== claim.attempt)
        return false;
      await this.finishLocked(c, result.rows[0], outcome, Date.now());
      return true;
    });
  }

  private async current(claim: DeliveryClaim): Promise<boolean> {
    return !!(
      await this.db.query(
        `SELECT d.id FROM deliveries d JOIN destinations t ON t.organization_id=d.organization_id AND t.id=d.destination_id
      JOIN projects p ON p.organization_id=d.organization_id AND p.id=d.project_id
      JOIN destination_secret_versions k ON k.organization_id=t.organization_id AND k.destination_id=t.id AND k.id=$4
      WHERE d.organization_id=$1 AND d.id=$2 AND d.lease_token=$3 AND d.status='processing' AND d.lease_until>now()
      AND t.status='active' AND p.status='active' AND (k.status='active' OR (k.status='overlap' AND k.valid_until>now()))`,
        [
          claim.row.organization_id,
          claim.row.id,
          claim.token,
          claim.row.secret_version_id,
        ],
      )
    ).rowCount;
  }

  async execute(signal: WorkSignal): Promise<void> {
    const claim = await this.claim(signal);
    if (!claim) return;
    const start = Date.now();
    let outcome: Outcome;
    if (!claim.row.payload)
      outcome = { error: 'payload_unavailable', latencyMs: 0 };
    else {
      let signature: string | undefined;
      try {
        signature = await this.signer.sign(
          claim.row.organization_id,
          claim.row.destination_id,
          claim.row.secret_version_id,
          claim.row.payload,
        );
      } catch {
        outcome = { error: 'unknown', latencyMs: Date.now() - start };
        await this.complete(claim, outcome);
        return;
      }
      if (!signature || !(await this.current(claim)))
        outcome = {
          error: 'credential_revoked',
          latencyMs: Date.now() - start,
        };
      else {
        try {
          const response = await this.transport.send({
            url: claim.row.url,
            body: claim.row.payload,
            headers: claim.row.headers,
            keyId: claim.row.secret_version_id,
            signature,
          });
          outcome = { ...response, latencyMs: Date.now() - start };
        } catch (error) {
          outcome = {
            error: error instanceof TransportError ? error.kind : 'connection',
            latencyMs: Date.now() - start,
          };
        }
      }
    }
    await this.complete(claim, outcome);
  }
}
