import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { Database } from '../../infrastructure/database/database.js';
import { appendAudit } from '../../infrastructure/database/audit.js';
import {
  KeyProtection,
  type ProtectedSecret,
} from '../../infrastructure/keys/key-protection.js';
import {
  allowedHeaders,
  safeTarget,
} from '../../infrastructure/http/safe-target.js';
import {
  authorizeProjectMutation,
  type Actor,
} from '../authorization/project-authorization.js';

const retryPolicy = {
  maxAttempts: 5,
  maxAgeMs: 86400000,
  baseDelayMs: 5000,
  maxDelayMs: 900000,
};
@Injectable()
export class DestinationService {
  constructor(
    private readonly db: Database,
    private readonly keys: KeyProtection,
  ) {}

  async signingMaterial(
    org: string,
    destination: string,
    version: string,
  ): Promise<Buffer | undefined> {
    const result = await this.db.query<{
      ciphertext: Buffer;
      nonce: Buffer;
      tag: Buffer;
      wrapped_key: Buffer;
      key_ref: string;
      algorithm: 'aes-256-gcm-v1';
    }>(
      `SELECT k.* FROM destination_secret_versions k JOIN destinations d ON d.organization_id=k.organization_id AND d.id=k.destination_id
       JOIN projects p ON p.organization_id=d.organization_id AND p.id=d.project_id
       WHERE k.organization_id=$1 AND k.destination_id=$2 AND k.id=$3 AND d.status='active' AND p.status='active'
       AND (k.status='active' OR (k.status='overlap' AND k.valid_until>now()))`,
      [org, destination, version],
    );
    const row = result.rows[0];
    if (!row) return undefined;
    return this.keys.reveal(
      {
        ciphertext: row.ciphertext,
        nonce: row.nonce,
        tag: row.tag,
        wrappedKey: row.wrapped_key,
        keyRef: row.key_ref,
        algorithm: row.algorithm,
      },
      {
        organizationId: org,
        resourceId: destination,
        versionId: version,
        purpose: 'destination-hmac',
      },
    );
  }

  async list(org: string, project: string) {
    return (
      await this.db.query(
        `SELECT d.id,d.name,d.status,v.id AS version_id,v.url,v.headers FROM destinations d
      LEFT JOIN destination_versions v ON v.id=d.current_version_id WHERE d.organization_id=$1 AND d.project_id=$2 ORDER BY d.created_at,d.id`,
        [org, project],
      )
    ).rows;
  }
  private async secret(org: string, destination: string, version: string) {
    const value = randomBytes(32).toString('base64url'),
      plain = Buffer.from(value);
    try {
      return {
        value,
        protectedValue: await this.keys.protect(plain, {
          organizationId: org,
          resourceId: destination,
          versionId: version,
          purpose: 'destination-hmac',
        }),
      };
    } finally {
      plain.fill(0);
    }
  }
  private async insertSecret(
    c: PoolClient,
    org: string,
    destination: string,
    id: string,
    s: ProtectedSecret,
  ) {
    await c.query(
      `INSERT INTO destination_secret_versions(id,organization_id,destination_id,status,ciphertext,nonce,tag,wrapped_key,key_ref,algorithm)
      VALUES ($1,$2,$3,'active',$4,$5,$6,$7,$8,$9)`,
      [
        id,
        org,
        destination,
        s.ciphertext,
        s.nonce,
        s.tag,
        s.wrappedKey,
        s.keyRef,
        s.algorithm,
      ],
    );
  }
  private async version(
    c: PoolClient,
    org: string,
    destination: string,
    secret: string,
    url: string,
    headers: Record<string, string>,
  ) {
    const id = randomUUID();
    await c.query(
      `INSERT INTO destination_versions(id,organization_id,destination_id,version,url,headers,connect_timeout_ms,total_timeout_ms,retry_policy,secret_version_id)
      SELECT $1,$2,$3,coalesce(max(version),0)+1,$4,$5,3000,10000,$6,$7 FROM destination_versions WHERE destination_id=$3`,
      [
        id,
        org,
        destination,
        url,
        JSON.stringify(headers),
        JSON.stringify(retryPolicy),
        secret,
      ],
    );
    await c.query(
      'UPDATE destinations SET current_version_id=$1 WHERE organization_id=$2 AND id=$3',
      [id, org, destination],
    );
    return id;
  }
  private async lock(c: PoolClient, org: string, project: string, id: string) {
    const row = await c.query<{ current_version_id: string }>(
      "SELECT current_version_id FROM destinations WHERE organization_id=$1 AND project_id=$2 AND id=$3 AND status='active' FOR UPDATE",
      [org, project, id],
    );
    if (!row.rowCount) throw new NotFoundException();
    return row.rows[0].current_version_id;
  }
  async create(
    org: string,
    project: string,
    actor: Actor,
    name: string,
    url: string,
    headers: unknown,
  ) {
    const target = await safeTarget(url),
      permitted = allowedHeaders(headers);
    const id = randomUUID(),
      keyId = randomUUID(),
      secret = await this.secret(org, id, keyId);
    await this.db.transaction(async (c) => {
      await authorizeProjectMutation(
        c,
        org,
        project,
        actor,
        'destination.write',
      );
      await c.query(
        'INSERT INTO destinations(id,organization_id,project_id,name) VALUES ($1,$2,$3,$4)',
        [id, org, project, name],
      );
      await this.insertSecret(c, org, id, keyId, secret.protectedValue);
      await this.version(c, org, id, keyId, target.url.href, permitted);
      await appendAudit(c, org, actor.id, 'destination.create', id, actor.type);
    });
    return { id, versionId: keyId, secret: secret.value };
  }
  async update(
    org: string,
    project: string,
    id: string,
    actor: Actor,
    url: string,
    headers: unknown,
  ) {
    const target = await safeTarget(url),
      permitted = allowedHeaders(headers);
    return this.db.transaction(async (c) => {
      await authorizeProjectMutation(
        c,
        org,
        project,
        actor,
        'destination.write',
      );
      const current = await this.lock(c, org, project, id);
      const key = await c.query<{ secret_version_id: string }>(
        'SELECT secret_version_id FROM destination_versions WHERE id=$1',
        [current],
      );
      const active = await c.query(
        "SELECT id FROM destination_secret_versions WHERE id=$1 AND status='active'",
        [key.rows[0].secret_version_id],
      );
      if (!active.rowCount) throw new ConflictException();
      const versionId = await this.version(
        c,
        org,
        id,
        key.rows[0].secret_version_id,
        target.url.href,
        permitted,
      );
      await appendAudit(c, org, actor.id, 'destination.update', id, actor.type);
      return { versionId };
    });
  }
  async rotate(org: string, project: string, id: string, actor: Actor) {
    const keyId = randomUUID(),
      secret = await this.secret(org, id, keyId);
    await this.db.transaction(async (c) => {
      await authorizeProjectMutation(
        c,
        org,
        project,
        actor,
        'destination.write',
      );
      const current = await this.lock(c, org, project, id);
      const config = await c.query<{
        url: string;
        headers: Record<string, string>;
      }>('SELECT url,headers FROM destination_versions WHERE id=$1', [current]);
      await c.query(
        "UPDATE destination_secret_versions SET status='overlap',valid_until=now()+interval '24 hours' WHERE destination_id=$1 AND status='active'",
        [id],
      );
      await this.insertSecret(c, org, id, keyId, secret.protectedValue);
      await this.version(
        c,
        org,
        id,
        keyId,
        config.rows[0].url,
        config.rows[0].headers,
      );
      await appendAudit(
        c,
        org,
        actor.id,
        'destination.key.rotate',
        keyId,
        actor.type,
      );
    });
    return { versionId: keyId, secret: secret.value };
  }
  async revoke(
    org: string,
    project: string,
    id: string,
    key: string,
    actor: Actor,
  ) {
    await this.db.transaction(async (c) => {
      await authorizeProjectMutation(
        c,
        org,
        project,
        actor,
        'destination.write',
      );
      await this.lock(c, org, project, id);
      const row = await c.query<{ status: string }>(
        'SELECT status FROM destination_secret_versions WHERE organization_id=$1 AND destination_id=$2 AND id=$3 FOR UPDATE',
        [org, id, key],
      );
      if (!row.rowCount) throw new NotFoundException();
      await c.query(
        "UPDATE destination_secret_versions SET status='revoked',valid_until=now() WHERE id=$1",
        [key],
      );
      if (row.rows[0].status === 'active') {
        await c.query("UPDATE destinations SET status='disabled' WHERE id=$1", [
          id,
        ]);
        await c.query(
          "UPDATE destination_secret_versions SET status='revoked',valid_until=now() WHERE destination_id=$1",
          [id],
        );
      }
      await appendAudit(
        c,
        org,
        actor.id,
        'destination.key.revoke',
        key,
        actor.type,
      );
    });
  }
  async disable(org: string, project: string, id: string, actor: Actor) {
    await this.db.transaction(async (c) => {
      await authorizeProjectMutation(
        c,
        org,
        project,
        actor,
        'destination.write',
      );
      await this.lock(c, org, project, id);
      await c.query("UPDATE destinations SET status='disabled' WHERE id=$1", [
        id,
      ]);
      await c.query(
        "UPDATE destination_secret_versions SET status='revoked',valid_until=now() WHERE destination_id=$1",
        [id],
      );
      await appendAudit(
        c,
        org,
        actor.id,
        'destination.disable',
        id,
        actor.type,
      );
    });
  }
}
