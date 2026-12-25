import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { Queue, QueueEvents, Worker, createPostgresBackend } from 'bullmq';

const port = Number(process.env.SPIKE_PG_PORT);
assert(Number.isInteger(port) && port > 0);
const connection = { host: '127.0.0.1', port, user: 'postgres', password: 'synthetic_spike_only', database: process.env.SPIKE_PG_DATABASE ?? 'postgres', migrate: true };
const queue = new Queue('retry-spike', { connection }, createPostgresBackend);
const events = new QueueEvents('retry-spike', { connection }, createPostgresBackend);
let starts = 0;
const worker = new Worker('retry-spike', async () => {
  starts++;
  throw new Error('synthetic failure');
}, { connection }, createPostgresBackend);
try {
  await events.waitUntilReady();
  const job = await queue.add('work', {}, { jobId: 'retry-1', attempts: 1 });
  await assert.rejects(job.waitUntilFinished(events, 15000), /synthetic failure/);
  await delay(1200);
  assert.equal(starts, 1);
  assert.equal(await job.getState(), 'failed');
  console.log(JSON.stringify({ transportAttemptsBounded: 'pass' }));
} finally {
  await worker.close();
  await events.close();
  await queue.close();
}
