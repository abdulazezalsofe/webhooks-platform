import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { test } from 'node:test';
import { Database } from '../src/infrastructure/database/database.js';
import {
  applyMigrations,
  type Migration,
} from '../src/infrastructure/database/migrations.js';
import { loadConfiguration } from '../src/config/environment.js';

test('PostgreSQL transactions and migrations survive rollback and upgrade', async () => {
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
  const schema = `wp018_${randomUUID().replaceAll('-', '')}`;
  const first: Migration = {
    id: '0001_probe',
    sql: 'CREATE TABLE probe (id integer PRIMARY KEY)',
  };
  const second: Migration = {
    id: '0002_label',
    sql: 'ALTER TABLE probe ADD COLUMN label text',
  };
  try {
    await applyMigrations(database, [first], schema);
    await applyMigrations(database, [first, second], schema);
    await Promise.all([
      applyMigrations(database, [first, second], schema),
      applyMigrations(database, [first, second], schema),
    ]);
    await assert.rejects(
      applyMigrations(
        database,
        [{ ...first, sql: 'SELECT 1' }, second],
        schema,
      ),
      /Migration history mismatch/,
    );
    await assert.rejects(
      database.transaction(async (client) => {
        await client.query(`INSERT INTO "${schema}".probe (id) VALUES (1)`);
        throw new Error('synthetic rollback');
      }),
      /synthetic rollback/,
    );
    assert.equal(
      (
        await database.query<{ n: string }>(
          `SELECT count(*) AS n FROM "${schema}".probe`,
        )
      ).rows[0].n,
      '0',
    );
    await assert.rejects(
      applyMigrations(
        database,
        [
          first,
          second,
          {
            id: '0003_fail',
            sql: 'ALTER TABLE probe ADD COLUMN transient text; SELECT * FROM nonexistent_probe',
          },
        ],
        schema,
      ),
    );
    const columns = await database.query<{ column_name: string }>(
      'SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2',
      [schema, 'probe'],
    );
    assert(!columns.rows.some((row) => row.column_name === 'transient'));
    assert.equal(
      (
        await database.query<{ n: string }>(
          `SELECT count(*) AS n FROM "${schema}".schema_migrations`,
        )
      ).rows[0].n,
      '2',
    );
  } finally {
    try {
      await database.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } finally {
      await database.onModuleDestroy();
    }
  }
});
