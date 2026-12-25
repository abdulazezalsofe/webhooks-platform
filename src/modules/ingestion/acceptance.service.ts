import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';

export interface Acceptance {
  organizationId: string;
  projectId: string;
  sourceId: string;
  signatureVersionId?: string;
  raw: Buffer;
  receivedAt: Date;
  requestKey?: string;
  providerEventId?: string;
  eventType?: string;
}

@Injectable()
export class AcceptanceService {
  constructor(private readonly database: Database) {}

  async accept(input: Acceptance) {
    const hash = createHash('sha256').update(input.raw).digest('hex');
    const fingerprint = createHash('sha256')
      .update(JSON.stringify([hash, input.providerEventId ?? null]))
      .digest('hex');
    return this.database.transaction(async (client) => {
      // Lock in project/source order, also used by configuration mutations.
      const project = await client.query(
        "SELECT id FROM projects WHERE organization_id=$1 AND id=$2 AND status='active' FOR SHARE",
        [input.organizationId, input.projectId],
      );
      if (!project.rowCount) throw new NotFoundException();
      const source = await client.query<{ signature_required: boolean }>(
        "SELECT signature_required FROM sources WHERE organization_id=$1 AND project_id=$2 AND id=$3 AND status='active' FOR UPDATE",
        [input.organizationId, input.projectId, input.sourceId],
      );
      if (!source.rowCount) throw new NotFoundException();
      if (source.rows[0].signature_required && !input.signatureVersionId)
        throw new UnauthorizedException();
      if (input.signatureVersionId) {
        const key = await client.query(
          "SELECT id FROM source_secret_versions WHERE organization_id=$1 AND source_id=$2 AND id=$3 AND (status='active' OR (status='overlap' AND valid_until>now())) FOR SHARE",
          [input.organizationId, input.sourceId, input.signatureVersionId],
        );
        if (!key.rowCount) throw new UnauthorizedException();
      }
      if (input.requestKey) {
        await client.query(
          'DELETE FROM ingress_requests WHERE organization_id=$1 AND source_id=$2 AND request_key=$3 AND expires_at<=now()',
          [input.organizationId, input.sourceId, input.requestKey],
        );
        const prior = await client.query<{
          fingerprint: string;
          event_id: string;
        }>(
          'SELECT fingerprint,event_id FROM ingress_requests WHERE organization_id=$1 AND source_id=$2 AND request_key=$3',
          [input.organizationId, input.sourceId, input.requestKey],
        );
        if (prior.rowCount) {
          if (prior.rows[0].fingerprint !== fingerprint)
            throw new ConflictException();
          return { eventId: prior.rows[0].event_id, duplicate: true };
        }
      }
      let eventId: string = randomUUID();
      let duplicate = false;
      if (input.providerEventId) {
        const prior = await client.query<{ id: string; payload_hash: string }>(
          'SELECT id,payload_hash FROM events WHERE organization_id=$1 AND source_id=$2 AND provider_event_id=$3',
          [input.organizationId, input.sourceId, input.providerEventId],
        );
        if (prior.rowCount) {
          if (prior.rows[0].payload_hash !== hash)
            throw new ConflictException();
          eventId = prior.rows[0].id;
          duplicate = true;
        }
      }
      if (!duplicate) {
        await client.query(
          'INSERT INTO events (id,organization_id,project_id,source_id,received_at,provider_event_id,payload,payload_hash,signature_version_id,event_type) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
          [
            eventId,
            input.organizationId,
            input.projectId,
            input.sourceId,
            input.receivedAt,
            input.providerEventId ?? null,
            input.raw,
            hash,
            input.signatureVersionId ?? null,
            input.eventType ?? null,
          ],
        );
        await client.query(
          "INSERT INTO outbox_messages (id,organization_id,message_type,event_id) VALUES ($1,$2,'event.accepted',$3)",
          [randomUUID(), input.organizationId, eventId],
        );
      }
      if (input.requestKey)
        await client.query(
          "INSERT INTO ingress_requests (organization_id,source_id,request_key,fingerprint,event_id,expires_at) VALUES ($1,$2,$3,$4,$5,now()+interval '24 hours')",
          [
            input.organizationId,
            input.sourceId,
            input.requestKey,
            fingerprint,
            eventId,
          ],
        );
      return { eventId, duplicate };
    });
  }
}
