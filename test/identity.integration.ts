import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import process from 'node:process';
import { test } from 'node:test';
import { createApplication } from '../src/bootstrap.js';
import { loadConfiguration } from '../src/config/environment.js';
import { Database } from '../src/infrastructure/database/database.js';
import { applyMigrations } from '../src/infrastructure/database/migrations.js';
import { verifyPassword } from '../src/modules/identity/infrastructure/password.js';
import { RegistrationRepository } from '../src/modules/identity/infrastructure/registration.repository.js';
import { AuthThrottle } from '../src/modules/identity/infrastructure/auth-throttle.js';
import { SessionService } from '../src/modules/identity/session.service.js';

test('registration commits ownership atomically and handles concurrent duplicate email', async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url)
    throw new Error(
      'TEST_DATABASE_URL is required for database integration tests',
    );
  const parsed = new URL(url);
  if (
    !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) ||
    !parsed.pathname.endsWith('_test')
  ) {
    throw new Error(
      'Integration tests require a loopback database ending in _test',
    );
  }
  const config = loadConfiguration({ NODE_ENV: 'test', DATABASE_URL: url });
  const database = new Database(config.databaseUrl);
  const email = `${randomUUID()}@example.test`;
  const failedEmail = `${randomUUID()}@example.test`;
  const unknownEmail = `${randomUUID()}@example.test`;
  const syntheticAddress = randomUUID();
  const throttleKey = (value: string) =>
    createHash('sha256').update(value).digest('hex');
  const failedUser = randomUUID();
  const failedOrganization = randomUUID();
  const constraint = `wp019_${randomUUID().replaceAll('-', '')}`;
  const password = 'synthetic registration password';
  const created: { userId: string; organizationId: string }[] = [];
  let app: Awaited<ReturnType<typeof createApplication>> | undefined;
  let constraintAdded = false;
  try {
    await applyMigrations(database);
    // The integration suite requires an exclusive disposable database.
    await database.query('DELETE FROM auth_throttle WHERE key = $1', [
      throttleKey('ip:127.0.0.1'),
    ]);
    app = await createApplication(
      { NODE_ENV: 'test', DATABASE_URL: url },
      true,
    );
    await app.listen(0, '127.0.0.1');
    const endpoint = `${await app.getUrl()}/v1/auth/register`;
    const register = () =>
      fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          organizationName: 'Synthetic',
        }),
      });
    const responses = await Promise.all([register(), register()]);
    assert.deepEqual(
      responses.map((response) => response.status).sort(),
      [201, 409],
    );
    const success = responses.find((response) => response.status === 201);
    assert(success);
    const result = (await success.json()) as {
      userId: string;
      organizationId: string;
    };
    created.push(result);
    const cookie = success.headers.getSetCookie()[0];
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /Secure/i);
    assert.match(cookie, /SameSite=Strict/i);
    const sessionCookie = cookie.split(';')[0];
    const user = await database.query<{ password_hash: string }>(
      'SELECT password_hash FROM users WHERE id = $1',
      [result.userId],
    );
    assert.equal(
      await verifyPassword(password, user.rows[0].password_hash),
      true,
    );
    const membership = await database.query<{ role: string }>(
      'SELECT role FROM memberships WHERE user_id = $1 AND organization_id = $2',
      [result.userId, result.organizationId],
    );
    assert.equal(membership.rows[0].role, 'Owner');
    const sessions = app.get(SessionService);
    const request = { headers: { cookie: sessionCookie }, socket: {} };
    assert.equal((await sessions.authenticate(request)).userId, result.userId);
    await assert.rejects(sessions.authenticate(request, true));
    const login = (loginEmail: string, loginPassword: string) =>
      fetch(`${endpoint.replace('/register', '/login')}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
    assert.equal((await login(email, 'incorrect password')).status, 401);
    assert.equal((await login(unknownEmail, 'incorrect password')).status, 401);
    const loggedIn = await login(email, password);
    assert.equal(loggedIn.status, 200);
    const loginCookie = loggedIn.headers.getSetCookie()[0].split(';')[0];
    const { csrfToken } = (await loggedIn.json()) as { csrfToken: string };
    const logout = (csrf?: string) =>
      fetch(`${endpoint.replace('/register', '/logout')}`, {
        method: 'POST',
        headers: {
          cookie: loginCookie,
          ...(csrf ? { 'x-csrf-token': csrf } : {}),
        },
      });
    assert.equal((await logout()).status, 401);
    assert.equal((await logout('A'.repeat(43))).status, 401);
    assert.equal((await logout(csrfToken)).status, 200);
    await assert.rejects(
      sessions.authenticate({ headers: { cookie: loginCookie }, socket: {} }),
    );
    await database.query(
      "UPDATE sessions SET expires_at = now() - interval '1 second' WHERE user_id = $1",
      [result.userId],
    );
    await assert.rejects(sessions.authenticate(request));
    const throttle = app.get(AuthThrottle);
    for (let index = 0; index < 10; index++)
      await throttle.consume(syntheticAddress, undefined);
    await assert.rejects(
      throttle.consume(syntheticAddress, undefined),
      /Too many requests/,
    );
    await database.query(
      `ALTER TABLE memberships ADD CONSTRAINT "${constraint}" CHECK (user_id <> '${failedUser}'::uuid) NOT VALID`,
    );
    constraintAdded = true;
    const repository = new RegistrationRepository(database);
    await assert.rejects(
      repository.create({
        userId: failedUser,
        organizationId: failedOrganization,
        email: failedEmail,
        passwordHash: 'synthetic',
        organizationName: 'Rollback',
      }),
    );
    assert.equal(
      (
        await database.query<{ n: string }>(
          'SELECT count(*) AS n FROM users WHERE id = $1',
          [failedUser],
        )
      ).rows[0].n,
      '0',
    );
    assert.equal(
      (
        await database.query<{ n: string }>(
          'SELECT count(*) AS n FROM organizations WHERE id = $1',
          [failedOrganization],
        )
      ).rows[0].n,
      '0',
    );
  } finally {
    await database.query(
      'DELETE FROM auth_throttle WHERE key = ANY($1::text[])',
      [
        [
          throttleKey('ip:127.0.0.1'),
          throttleKey(`email:${email}`),
          throttleKey(`email:${unknownEmail}`),
          throttleKey(`ip:${syntheticAddress}`),
        ],
      ],
    );
    if (constraintAdded)
      await database.query(
        `ALTER TABLE memberships DROP CONSTRAINT "${constraint}"`,
      );
    for (const record of created) {
      await database.transaction(async (client) => {
        await client.query('DELETE FROM sessions WHERE user_id = $1', [
          record.userId,
        ]);
        await client.query(
          'DELETE FROM memberships WHERE organization_id = $1 AND user_id = $2',
          [record.organizationId, record.userId],
        );
        await client.query('DELETE FROM organizations WHERE id = $1', [
          record.organizationId,
        ]);
        await client.query('DELETE FROM users WHERE id = $1', [record.userId]);
      });
    }
    await app?.close();
    await database.onModuleDestroy();
  }
});
