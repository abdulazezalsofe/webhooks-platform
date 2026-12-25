import assert from 'node:assert/strict';
import pg from 'pg';
import { runMigrations as oldMigrations, assertSchemaCompatibility as oldCheck } from 'bullmq-older';
import { runMigrations, assertSchemaCompatibility } from 'bullmq';

const port = Number(process.env.SPIKE_PG_PORT);
assert(Number.isInteger(port) && port > 0);
const client = new pg.Client({ host: '127.0.0.1', port, user: 'postgres', password: 'synthetic_spike_only', database: process.env.SPIKE_PG_DATABASE ?? 'postgres' });
await client.connect();
try {
  const oldVersion = await oldMigrations(client, 'spike_upgrade_67');
  assert.equal(await oldCheck(client, 'spike_upgrade_67'), oldVersion);
  const newVersion = await runMigrations(client, 'spike_upgrade_67');
  assert(newVersion >= oldVersion);
  assert.equal(await assertSchemaCompatibility(client, 'spike_upgrade_67'), newVersion);
  console.log(JSON.stringify({ oldPackage: '6.7.0', newPackage: '6.9.0', oldVersion, newVersion, pendingMigrationsApplied: newVersion > oldVersion }));
} finally {
  await client.end();
}
