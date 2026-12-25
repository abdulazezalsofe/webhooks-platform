import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import pg from 'pg';
import { Queue, QueueEvents, Worker, createPostgresBackend } from 'bullmq';

// This destructive test is restricted to the explicitly named disposable container.
assert.equal(process.env.SPIKE_DISPOSABLE_CONTAINER, 'codex-webhooks-queue-spike');
const port = Number(process.env.SPIKE_PG_PORT);
assert(Number.isInteger(port) && port > 0);
const docker = promisify(execFile);
const connection = { host: '127.0.0.1', port, user: 'postgres', password: 'synthetic_spike_only', database: process.env.SPIKE_PG_DATABASE ?? 'postgres', connectionTimeoutMillis: 2000, query_timeout: 1500 };
const pool = new pg.Pool(connection);
const queue = new Queue('outage-spike', { connection, skipMigrations: false }, createPostgresBackend);
const events = new QueueEvents('outage-spike', { connection }, createPostgresBackend);
let worker;
let paused = false;
try {
  await events.waitUntilReady();
  worker = new Worker('outage-spike', async (job) => job.id, { connection }, createPostgresBackend);
  worker.on('error', () => {});
  queue.on('error', () => {});
  events.on('error', () => {});
  assert.equal((await pool.query('select 1 as ok')).rows[0].ok, 1);
  await docker('docker', ['pause', process.env.SPIKE_DISPOSABLE_CONTAINER]);
  paused = true;
  await assert.rejects(pool.query('select 1'));
  await docker('docker', ['unpause', process.env.SPIKE_DISPOSABLE_CONTAINER]);
  paused = false;
  assert.equal((await pool.query('select 1 as ok')).rows[0].ok, 1);
  const job = await queue.add('work', {}, { jobId: 'after-outage', attempts: 1 });
  assert.equal(await job.waitUntilFinished(events, 20000), 'after-outage');
  console.log(JSON.stringify({ unavailableQueryRejected: 'pass', resumedProcessing: 'pass' }));
} finally {
  if (paused) await docker('docker', ['unpause', process.env.SPIKE_DISPOSABLE_CONTAINER]);
  await worker?.close();
  await events.close();
  await queue.close();
  await pool.end();
}
