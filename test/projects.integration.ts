import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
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

test('project-scoped keys cannot cross tenants or survive revocation and project disable', async () => {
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
      { NODE_ENV: 'test', DATABASE_URL: url },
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
    const created = await human('/projects', 'POST', {
      name: 'Synthetic project',
    });
    assert.equal(created.status, 201);
    const { id: projectId } = (await created.json()) as { id: string };
    const createdKey = await human('/api-keys', 'POST', {
      projectId,
      scopes: ['project.read'],
    });
    assert.equal(createdKey.status, 201);
    const { id: keyId, key } = (await createdKey.json()) as {
      id: string;
      key: string;
    };
    const machine = (path: string, method = 'GET') =>
      fetch(base + path, {
        method,
        headers: { authorization: `Bearer ${key}` },
      });
    assert.equal((await machine(`/projects/${projectId}`)).status, 200);
    assert.equal((await machine(`/projects/${randomUUID()}`)).status, 403);
    assert.equal((await machine('/projects')).status, 403);
    assert.equal((await machine('/api-keys')).status, 403);
    assert.equal((await human(`/api-keys/${keyId}`, 'DELETE')).status, 200);
    assert.equal((await machine(`/projects/${projectId}`)).status, 401);
    const another = await human('/api-keys', 'POST', {
      projectId,
      scopes: ['project.read'],
    });
    const second = (await another.json()) as { key: string };
    assert.equal(
      (await human(`/projects/${projectId}`, 'PATCH', { status: 'disabled' }))
        .status,
      200,
    );
    assert.equal(
      (
        await fetch(`${base}/projects/${projectId}`, {
          headers: { authorization: `Bearer ${second.key}` },
        })
      ).status,
      401,
    );
  } finally {
    await app?.close();
    await database.transaction(async (client) => {
      await client.query(
        'DELETE FROM audit_records WHERE organization_id = $1',
        [account.organizationId],
      );
      await client.query('DELETE FROM api_keys WHERE organization_id = $1', [
        account.organizationId,
      ]);
      await client.query('DELETE FROM projects WHERE organization_id = $1', [
        account.organizationId,
      ]);
      await client.query('DELETE FROM sessions WHERE user_id = $1', [
        account.userId,
      ]);
      await client.query('DELETE FROM memberships WHERE organization_id = $1', [
        account.organizationId,
      ]);
      await client.query('DELETE FROM organizations WHERE id = $1', [
        account.organizationId,
      ]);
      await client.query('DELETE FROM users WHERE id = $1', [account.userId]);
    });
    await database.onModuleDestroy();
  }
});
