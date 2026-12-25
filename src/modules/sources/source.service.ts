import { Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes, randomUUID } from 'node:crypto';
import { Database } from '../../infrastructure/database/database.js';
import { appendAudit } from '../../infrastructure/database/audit.js';
import {
  KeyProtection,
  type ProtectedSecret,
} from '../../infrastructure/keys/key-protection.js';
import {
  authorizeProjectMutation,
  type Actor,
} from '../authorization/project-authorization.js';
import type { PoolClient } from 'pg';

@Injectable()
export class SourceService {
  constructor(
    private readonly database: Database,
    private readonly keys: KeyProtection,
  ) {}

  async resolveIngress(publicId: string) {
    if (!/^[A-Za-z0-9_-]{22}$/.test(publicId)) return undefined;
    const result = await this.database.query<{
      id: string;
      organization_id: string;
      project_id: string;
      signature_required: boolean;
    }>(
      `SELECT s.id, s.organization_id, s.project_id, s.signature_required FROM sources s
       JOIN projects p ON p.organization_id = s.organization_id AND p.id = s.project_id
       WHERE s.public_id = $1 AND s.status = 'active' AND p.status = 'active'`,
      [publicId],
    );
    return result.rows[0];
  }

  async list(organizationId: string, projectId: string) {
    return (
      await this.database.query<{
        id: string;
        public_id: string;
        name: string;
        status: string;
        signature_required: boolean;
      }>(
        'SELECT id, public_id, name, status, signature_required FROM sources WHERE organization_id = $1 AND project_id = $2 ORDER BY created_at, id',
        [organizationId, projectId],
      )
    ).rows;
  }

  async create(
    organizationId: string,
    projectId: string,
    actor: Actor,
    name: string,
    signatureRequired: boolean,
  ) {
    const id = randomUUID();
    const publicId = randomBytes(16).toString('base64url');
    const versionId = randomUUID();
    await this.checkProject(organizationId, projectId);
    const { value, protectedValue } = await this.newSecret(
      organizationId,
      id,
      versionId,
    );
    await this.database.transaction(async (client) => {
      await authorizeProjectMutation(
        client,
        organizationId,
        projectId,
        actor,
        'source.write',
      );
      await client.query(
        'INSERT INTO sources (id, organization_id, project_id, public_id, name, signature_required) VALUES ($1,$2,$3,$4,$5,$6)',
        [id, organizationId, projectId, publicId, name, signatureRequired],
      );
      await this.insertVersion(
        client,
        organizationId,
        id,
        versionId,
        1,
        protectedValue,
      );
      await appendAudit(
        client,
        organizationId,
        actor.id,
        'source.create',
        id,
        actor.type,
      );
    });
    return { id, publicId, versionId, secret: value };
  }

  async rotate(
    organizationId: string,
    projectId: string,
    sourceId: string,
    actor: Actor,
  ) {
    await this.findActive(organizationId, projectId, sourceId);
    const versionId = randomUUID();
    const { value, protectedValue } = await this.newSecret(
      organizationId,
      sourceId,
      versionId,
    );
    await this.database.transaction(async (client) => {
      await authorizeProjectMutation(
        client,
        organizationId,
        projectId,
        actor,
        'source.write',
      );
      const source = await client.query(
        "SELECT id FROM sources WHERE organization_id = $1 AND project_id = $2 AND id = $3 AND status = 'active' FOR UPDATE",
        [organizationId, projectId, sourceId],
      );
      if (!source.rowCount) throw new NotFoundException();
      const version = await client.query<{ n: number }>(
        'SELECT coalesce(max(version), 0)::int + 1 AS n FROM source_secret_versions WHERE source_id = $1',
        [sourceId],
      );
      await client.query(
        "UPDATE source_secret_versions SET status = 'revoked', valid_until = now() WHERE source_id = $1 AND status = 'overlap'",
        [sourceId],
      );
      await client.query(
        "UPDATE source_secret_versions SET status = 'overlap', valid_until = now() + interval '1 hour' WHERE source_id = $1 AND status = 'active'",
        [sourceId],
      );
      await this.insertVersion(
        client,
        organizationId,
        sourceId,
        versionId,
        version.rows[0].n,
        protectedValue,
      );
      await appendAudit(
        client,
        organizationId,
        actor.id,
        'source.key.rotate',
        versionId,
        actor.type,
      );
    });
    return { versionId, secret: value };
  }

  async revoke(
    organizationId: string,
    projectId: string,
    sourceId: string,
    versionId: string,
    actor: Actor,
  ) {
    await this.database.transaction(async (client) => {
      await authorizeProjectMutation(
        client,
        organizationId,
        projectId,
        actor,
        'source.write',
      );
      const source = await client.query(
        'SELECT id FROM sources WHERE organization_id = $1 AND project_id = $2 AND id = $3 FOR UPDATE',
        [organizationId, projectId, sourceId],
      );
      if (!source.rowCount) throw new NotFoundException();
      const version = await client.query<{ status: string }>(
        'SELECT status FROM source_secret_versions WHERE organization_id = $1 AND source_id = $2 AND id = $3',
        [organizationId, sourceId, versionId],
      );
      if (!version.rowCount) throw new NotFoundException();
      await client.query(
        "UPDATE source_secret_versions SET status = 'revoked', valid_until = now() WHERE organization_id = $1 AND source_id = $2 AND id = $3",
        [organizationId, sourceId, versionId],
      );
      if (version.rows[0].status === 'active') {
        await client.query(
          "UPDATE sources SET status = 'disabled' WHERE id = $1 AND organization_id = $2",
          [sourceId, organizationId],
        );
        await client.query(
          "UPDATE source_secret_versions SET status = 'revoked', valid_until = now() WHERE source_id = $1 AND organization_id = $2",
          [sourceId, organizationId],
        );
      }
      await appendAudit(
        client,
        organizationId,
        actor.id,
        'source.key.revoke',
        versionId,
        actor.type,
      );
    });
  }

  async disable(
    organizationId: string,
    projectId: string,
    sourceId: string,
    actor: Actor,
  ) {
    await this.database.transaction(async (client) => {
      await authorizeProjectMutation(
        client,
        organizationId,
        projectId,
        actor,
        'source.write',
      );
      const result = await client.query(
        "UPDATE sources SET status = 'disabled' WHERE organization_id = $1 AND project_id = $2 AND id = $3 RETURNING id",
        [organizationId, projectId, sourceId],
      );
      if (!result.rowCount) throw new NotFoundException();
      await client.query(
        "UPDATE source_secret_versions SET status = 'revoked', valid_until = now() WHERE organization_id = $1 AND source_id = $2",
        [organizationId, sourceId],
      );
      await appendAudit(
        client,
        organizationId,
        actor.id,
        'source.disable',
        sourceId,
        actor.type,
      );
    });
  }

  async verificationMaterial(
    organizationId: string,
    sourceId: string,
    versionId: string,
  ): Promise<Buffer | undefined> {
    const result = await this.database.query<{
      ciphertext: Buffer;
      nonce: Buffer;
      tag: Buffer;
      wrapped_key: Buffer;
      key_ref: string;
      algorithm: 'aes-256-gcm-v1';
    }>(
      `
      SELECT k.* FROM source_secret_versions k JOIN sources s ON s.organization_id = k.organization_id AND s.id = k.source_id
      JOIN projects p ON p.organization_id = s.organization_id AND p.id = s.project_id
      WHERE k.organization_id = $1 AND k.source_id = $2 AND k.id = $3 AND s.status = 'active' AND p.status = 'active'
      AND (k.status = 'active' OR (k.status = 'overlap' AND k.valid_until > now()))`,
      [organizationId, sourceId, versionId],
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
        organizationId,
        resourceId: sourceId,
        versionId,
        purpose: 'source-hmac',
      },
    );
  }

  private async checkProject(organizationId: string, projectId: string) {
    if (
      !(
        await this.database.query(
          "SELECT id FROM projects WHERE organization_id = $1 AND id = $2 AND status = 'active'",
          [organizationId, projectId],
        )
      ).rowCount
    )
      throw new NotFoundException();
  }
  private async findActive(
    organizationId: string,
    projectId: string,
    id: string,
  ) {
    if (
      !(
        await this.database.query(
          "SELECT id FROM sources WHERE organization_id = $1 AND project_id = $2 AND id = $3 AND status = 'active'",
          [organizationId, projectId, id],
        )
      ).rowCount
    )
      throw new NotFoundException();
  }
  private async newSecret(
    organizationId: string,
    resourceId: string,
    versionId: string,
  ) {
    const value = randomBytes(32).toString('base64url');
    const plaintext = Buffer.from(value);
    try {
      return {
        value,
        protectedValue: await this.keys.protect(plaintext, {
          organizationId,
          resourceId,
          versionId,
          purpose: 'source-hmac',
        }),
      };
    } finally {
      plaintext.fill(0);
    }
  }
  private async insertVersion(
    client: PoolClient,
    organizationId: string,
    sourceId: string,
    id: string,
    version: number,
    secret: ProtectedSecret,
  ) {
    await client.query(
      `INSERT INTO source_secret_versions (id, organization_id, source_id, version, status, ciphertext, nonce, tag, wrapped_key, key_ref, algorithm)
      VALUES ($1,$2,$3,$4,'active',$5,$6,$7,$8,$9,$10)`,
      [
        id,
        organizationId,
        sourceId,
        version,
        secret.ciphertext,
        secret.nonce,
        secret.tag,
        secret.wrappedKey,
        secret.keyRef,
        secret.algorithm,
      ],
    );
  }
}
