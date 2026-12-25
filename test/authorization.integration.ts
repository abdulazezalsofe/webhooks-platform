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

test('membership mutations enforce tenant, role and concurrent owner protection', async () => {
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
  const first = {
    userId: randomUUID(),
    organizationId: randomUUID(),
    email: `${randomUUID()}@example.test`,
    passwordHash: 'synthetic',
    organizationName: 'Synthetic A',
  };
  const second = {
    userId: randomUUID(),
    organizationId: randomUUID(),
    email: `${randomUUID()}@example.test`,
    passwordHash: 'synthetic',
    organizationName: 'Synthetic B',
  };
  let app: Awaited<ReturnType<typeof createApplication>> | undefined;
  try {
    await applyMigrations(database);
    const repository = new RegistrationRepository(database);
    await repository.create(first);
    await repository.create(second);
    app = await createApplication(
      { NODE_ENV: 'test', DATABASE_URL: url },
      true,
    );
    await app.listen(0, '127.0.0.1');
    const sessions = app.get(SessionService);
    const a = await sessions.issue(first.userId);
    const b = await sessions.issue(second.userId);
    const base = `${await app.getUrl()}/v1/organizations/${first.organizationId}/memberships`;
    const call = (
      session: typeof a,
      method: string,
      suffix = '',
      body?: unknown,
    ) =>
      fetch(base + suffix, {
        method,
        headers: {
          cookie: `${sessionCookie}=${session.session}`,
          'x-csrf-token': session.csrfToken,
          'content-type': 'application/json',
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    assert.equal((await call(b, 'GET')).status, 403);
    assert.equal(
      (await call(a, 'POST', '', { userId: second.userId, role: 'Viewer' }))
        .status,
      201,
    );
    assert.equal(
      (await call(b, 'PATCH', `/${second.userId}`, { role: 'Owner' })).status,
      403,
    );
    assert.equal(
      (await call(a, 'PATCH', `/${first.userId}`, { role: 'Viewer' })).status,
      403,
    );
    assert.equal(
      (await call(a, 'PATCH', `/${second.userId}`, { role: 'Owner' })).status,
      200,
    );
    const removals = await Promise.all([
      call(a, 'DELETE', `/${second.userId}`),
      call(b, 'DELETE', `/${first.userId}`),
    ]);
    assert.deepEqual(
      removals.map((response) => response.status).sort(),
      [200, 403],
    );
    const owners = await database.query<{ n: string }>(
      "SELECT count(*) AS n FROM memberships WHERE organization_id = $1 AND role = 'Owner'",
      [first.organizationId],
    );
    assert.equal(owners.rows[0].n, '1');
    const audits = await database.query<{ n: string }>(
      'SELECT count(*) AS n FROM audit_records WHERE organization_id = $1',
      [first.organizationId],
    );
    assert.equal(audits.rows[0].n, '3');
  } finally {
    await app?.close();
    await database.transaction(async (client) => {
      const orgs = [first.organizationId, second.organizationId];
      const users = [first.userId, second.userId];
      await client.query(
        'DELETE FROM audit_records WHERE organization_id = ANY($1::uuid[])',
        [orgs],
      );
      await client.query(
        'DELETE FROM sessions WHERE user_id = ANY($1::uuid[])',
        [users],
      );
      await client.query(
        'DELETE FROM memberships WHERE organization_id = ANY($1::uuid[])',
        [orgs],
      );
      await client.query(
        'DELETE FROM organizations WHERE id = ANY($1::uuid[])',
        [orgs],
      );
      await client.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [
        users,
      ]);
    });
    await database.onModuleDestroy();
  }
});
