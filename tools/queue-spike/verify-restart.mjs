import assert from 'node:assert/strict';
import pg from 'pg';
import { Queue, createPostgresBackend } from 'bullmq';

const port = Number(process.env.SPIKE_PG_PORT);
assert(Number.isInteger(port) && port > 0);
const connection = { host: '127.0.0.1', port, user: 'postgres', password: 'synthetic_spike_only', database: process.env.SPIKE_PG_DATABASE ?? 'postgres' };
const pool = new pg.Pool(connection);
const queue = new Queue('spike', { connection }, createPostgresBackend);
try {
  assert.equal((await pool.query("select due from spike_intent where id = 'reconcile-1'")).rows[0].due, true);
  const job = await queue.getJob('stable-1');
  assert(job);
  assert.equal(await job.getState(), 'completed');
  console.log(JSON.stringify({ postgresRestartPersistence: 'pass' }));
} finally {
  await queue.close();
  await pool.end();
}
