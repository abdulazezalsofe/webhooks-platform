import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import process from 'node:process';
import { test } from 'node:test';
import { createApplication } from '../src/bootstrap.js';
import { loadConfiguration } from '../src/config/environment.js';
import { Database } from '../src/infrastructure/database/database.js';
import { applyMigrations } from '../src/infrastructure/database/migrations.js';
import { RegistrationRepository } from '../src/modules/identity/infrastructure/registration.repository.js';
import {
  SessionService,
  sessionCookie,
} from '../src/modules/identity/session.service.js';
import { SourceService } from '../src/modules/sources/source.service.js';
import { SignatureService } from '../src/modules/ingestion/signature.service.js';
import { OutboundSignatureService } from '../src/modules/destinations/outbound-signature.service.js';
import { createHmac } from 'node:crypto';

test('source secrets are protected, scoped, rotated and revoked', async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is required');
  const parsed = new URL(url);
  if (
    !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) ||
    !parsed.pathname.endsWith('_test')
  )
    throw new Error('A loopback test database is required');
  const database = new Database(
    loadConfiguration({ NODE_ENV: 'test', DATABASE_URL: url }).databaseUrl,
  );
  const account = {
    userId: randomUUID(),
    organizationId: randomUUID(),
    email: `${randomUUID()}@example.test`,
    passwordHash: 'synthetic',
    organizationName: 'Synthetic',
  };
  let app: Awaited<ReturnType<typeof createApplication>> | undefined;
  try {
    await applyMigrations(database);
    await new RegistrationRepository(database).create(account);
    app = await createApplication(
      {
        NODE_ENV: 'test',
        DATABASE_URL: url,
        KEY_PROVIDER: 'local',
        LOCAL_KEY_ENCRYPTION_KEY: randomBytes(32).toString('base64'),
      },
      true,
    );
    await app.listen(0, '127.0.0.1');
    const session = await app.get(SessionService).issue(account.userId);
    const base = `${await app.getUrl()}/v1/organizations/${account.organizationId}`;
    const human = (path: string, method: string, body?: unknown) =>
      fetch(base + path, {
        method,
        headers: {
          cookie: `${sessionCookie}=${session.session}`,
          'x-csrf-token': session.csrfToken,
          'content-type': 'application/json',
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    const project = await human('/projects', 'POST', { name: 'Synthetic' });
    assert.equal(project.status, 201);
    const { id: projectId } = (await project.json()) as { id: string };
    const destinationPath = `/projects/${projectId}/destinations`;
    assert.equal(
      (
        await human(destinationPath, 'POST', {
          name: 'Unsafe',
          url: 'https://127.0.0.1',
        })
      ).status,
      400,
    );
    const destinationResponse = await human(destinationPath, 'POST', {
      name: 'Synthetic',
      url: 'https://8.8.8.8/first',
      headers: { 'x-custom': 'one' },
    });
    assert.equal(destinationResponse.status, 201);
    const destination = (await destinationResponse.json()) as {
      id: string;
      versionId: string;
    };
    const updated = await human(
      `${destinationPath}/${destination.id}`,
      'PATCH',
      { url: 'https://8.8.8.8/second', headers: { 'x-custom': 'two' } },
    );
    assert.equal(updated.status, 200);
    const versions = await database.query<{ url: string }>(
      'SELECT url FROM destination_versions WHERE destination_id=$1 ORDER BY version',
      [destination.id],
    );
    assert.deepEqual(
      versions.rows.map((v) => v.url),
      ['https://8.8.8.8/first', 'https://8.8.8.8/second'],
    );
    const rulePath = `/projects/${projectId}/rules`;
    assert.equal(
      (
        await human(rulePath, 'POST', {
          destinationId: randomUUID(),
          eventType: 'order.created',
        })
      ).status,
      404,
    );
    const ruleResponse = await human(rulePath, 'POST', {
      destinationId: destination.id,
      eventType: 'order.created',
    });
    assert.equal(ruleResponse.status, 201);
    const rule = (await ruleResponse.json()) as { id: string };
    assert.equal(
      (
        await human(rulePath, 'POST', {
          destinationId: destination.id,
          eventType: 'order.created',
        })
      ).status,
      409,
    );
    assert.equal(
      (await human(`${rulePath}/${rule.id}`, 'PATCH', { enabled: false }))
        .status,
      200,
    );
    const disabledRule = await database.query<{ enabled: boolean }>(
      'SELECT enabled FROM routing_rules WHERE id=$1',
      [rule.id],
    );
    assert.equal(disabledRule.rows[0].enabled, false);
    assert.equal(
      (await human(`${destinationPath}/${destination.id}/rotate`, 'POST'))
        .status,
      201,
    );
    const path = `/projects/${projectId}/sources`;
    const response = await human(path, 'POST', { name: 'Synthetic source' });
    assert.equal(response.status, 201);
    const source = (await response.json()) as {
      id: string;
      publicId: string;
      versionId: string;
      secret: string;
    };
    assert(source.publicId);
    const signer = app.get(OutboundSignatureService);
    assert(
      await signer.sign(
        account.organizationId,
        destination.id,
        destination.versionId,
        Buffer.from('{}'),
      ),
    );
    assert.equal(
      (
        await human(
          `${destinationPath}/${destination.id}/keys/${destination.versionId}`,
          'DELETE',
        )
      ).status,
      200,
    );
    assert.equal(
      await signer.sign(
        account.organizationId,
        destination.id,
        destination.versionId,
        Buffer.from('{}'),
      ),
      undefined,
    );
    const signatures = app.get(SignatureService);
    const raw = Buffer.from('{ "a": 1 }');
    const signature =
      'sha256=' + createHmac('sha256', source.secret).update(raw).digest('hex');
    const headers = {
      'x-webhooks-key-id': source.versionId,
      'x-webhooks-signature': signature,
    };
    assert.equal(
      await signatures.verify(
        account.organizationId,
        source.id,
        true,
        headers,
        raw,
      ),
      source.versionId,
    );
    await assert.rejects(
      signatures.verify(
        account.organizationId,
        source.id,
        true,
        headers,
        Buffer.from('{"a":1}'),
      ),
    );
    await assert.rejects(
      signatures.verify(account.organizationId, source.id, true, {}, raw),
    );
    assert.equal(
      await signatures.verify(
        account.organizationId,
        source.id,
        false,
        {},
        raw,
      ),
      undefined,
    );
    const ingest = (body: string, key: string, signatureOverride?: string) =>
      fetch(
        `${base.split('/v1/organizations/')[0]}/v1/ingest/${source.publicId}`,
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-webhooks-key-id': source.versionId,
            'x-webhooks-signature':
              signatureOverride ??
              'sha256=' +
                createHmac('sha256', source.secret).update(body).digest('hex'),
            'x-idempotency-key': key,
          },
          body,
        },
      );
    const eventBody = '{ "event_id": "provider-1", "value": 1 }';
    const concurrent = await Promise.all([
      ingest(eventBody, 'request-1'),
      ingest(eventBody, 'request-1'),
    ]);
    assert.deepEqual(
      concurrent.map((r) => r.status),
      [202, 202],
    );
    const results = await Promise.all(
      concurrent.map(
        (r) => r.json() as Promise<{ eventId: string; duplicate: boolean }>,
      ),
    );
    assert.equal(results[0].eventId, results[1].eventId);
    assert.equal(results.filter((r) => r.duplicate).length, 1);
    assert.equal(
      (await ingest('{ "event_id": "provider-1", "value": 2 }', 'request-1'))
        .status,
      409,
    );
    assert.equal(
      (await ingest('{ "event_id": "provider-1", "value": 2 }', 'request-2'))
        .status,
      409,
    );
    assert.equal((await ingest(eventBody, 'request-3', signature)).status, 401);
    const counts = await database.query<{ events: number; outbox: number }>(
      'SELECT (SELECT count(*)::int FROM events WHERE organization_id=$1) AS events, (SELECT count(*)::int FROM outbox_messages WHERE organization_id=$1) AS outbox',
      [account.organizationId],
    );
    assert.deepEqual(counts.rows[0], { events: 1, outbox: 1 });
    const trigger = 'test_fail_' + account.organizationId.replaceAll('-', '');
    await database.query(`CREATE FUNCTION ${trigger}() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.organization_id = '${account.organizationId}'::uuid THEN RAISE EXCEPTION 'synthetic failure'; END IF; RETURN NEW; END $$`);
    try {
      await database.query(
        `CREATE TRIGGER ${trigger} BEFORE INSERT ON outbox_messages FOR EACH ROW EXECUTE FUNCTION ${trigger}()`,
      );
      assert.equal(
        (await ingest('{ "event_id": "rollback" }', 'rollback')).status,
        500,
      );
      const rollback = await database.query<{ n: number }>(
        'SELECT count(*)::int AS n FROM events WHERE organization_id=$1',
        [account.organizationId],
      );
      assert.equal(rollback.rows[0].n, 1);
    } finally {
      await database.query(
        `DROP TRIGGER IF EXISTS ${trigger} ON outbox_messages`,
      );
      await database.query(`DROP FUNCTION ${trigger}()`);
    }
    const service = app.get(SourceService);
    const material = await service.verificationMaterial(
      account.organizationId,
      source.id,
      source.versionId,
    );
    assert.equal(material?.toString(), source.secret);
    material?.fill(0);
    assert.equal(
      await service.verificationMaterial(
        randomUUID(),
        source.id,
        source.versionId,
      ),
      undefined,
    );
    const stored = await database.query<{
      ciphertext: Buffer;
      wrapped_key: Buffer;
    }>(
      'SELECT ciphertext, wrapped_key FROM source_secret_versions WHERE id = $1',
      [source.versionId],
    );
    assert(!stored.rows[0].ciphertext.includes(Buffer.from(source.secret)));
    assert(!stored.rows[0].wrapped_key.includes(Buffer.from(source.secret)));
    const rotated = await human(`${path}/${source.id}/rotate`, 'POST');
    assert.equal(rotated.status, 201);
    const next = (await rotated.json()) as {
      versionId: string;
      secret: string;
    };
    const overlap = await service.verificationMaterial(
      account.organizationId,
      source.id,
      source.versionId,
    );
    assert.equal(overlap?.toString(), source.secret);
    overlap?.fill(0);
    assert.equal(
      (await human(`${path}/${source.id}/keys/${source.versionId}`, 'DELETE'))
        .status,
      200,
    );
    assert.equal(
      await service.verificationMaterial(
        account.organizationId,
        source.id,
        source.versionId,
      ),
      undefined,
    );
    await assert.rejects(
      signatures.verify(account.organizationId, source.id, true, headers, raw),
    );
    assert.equal((await human(`${path}/${source.id}`, 'DELETE')).status, 200);
    assert.equal(
      await service.verificationMaterial(
        account.organizationId,
        source.id,
        next.versionId,
      ),
      undefined,
    );
    assert.equal(
      (await human(`${path}/${source.id}/rotate`, 'POST')).status,
      404,
    );
    const audit = await database.query<{ action: string }>(
      'SELECT action FROM audit_records WHERE organization_id = $1',
      [account.organizationId],
    );
    assert(audit.rows.some((row) => row.action === 'source.key.rotate'));
  } finally {
    await app?.close();
    await database.transaction(async (client) => {
      await client.query('DELETE FROM routing_rules WHERE organization_id=$1', [
        account.organizationId,
      ]);
      await client.query(
        'UPDATE destinations SET current_version_id=NULL WHERE organization_id=$1',
        [account.organizationId],
      );
      for (const table of [
        'destination_versions',
        'destination_secret_versions',
        'destinations',
      ])
        await client.query(`DELETE FROM ${table} WHERE organization_id=$1`, [
          account.organizationId,
        ]);
      for (const table of [
        'outbox_messages',
        'ingress_requests',
        'events',
        'source_secret_versions',
        'sources',
        'audit_records',
        'api_keys',
        'projects',
        'memberships',
      ])
        await client.query(`DELETE FROM ${table} WHERE organization_id = $1`, [
          account.organizationId,
        ]);
      await client.query('DELETE FROM sessions WHERE user_id = $1', [
        account.userId,
      ]);
      await client.query('DELETE FROM organizations WHERE id = $1', [
        account.organizationId,
      ]);
      await client.query('DELETE FROM users WHERE id = $1', [account.userId]);
    });
    await database.onModuleDestroy();
  }
});
