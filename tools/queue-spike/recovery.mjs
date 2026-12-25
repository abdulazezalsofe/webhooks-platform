import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { Queue, QueueEvents, Worker, createPostgresBackend } from 'bullmq';

const connection = {
  host: '127.0.0.1',
  port: Number(process.env.SPIKE_PG_PORT),
  user: 'postgres',
  password: 'synthetic_spike_only',
  database: process.env.SPIKE_PG_DATABASE ?? 'postgres',
  migrate: true,
};
const queue = new Queue('crash-spike', { connection }, createPostgresBackend);
const events = new QueueEvents('crash-spike', { connection }, createPostgresBackend);
let child;
let worker;
try {
  await events.waitUntilReady();
  child = fork(new URL('./crash-worker.mjs', import.meta.url), [], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] });
  const claimed = once(child, 'message', { signal: AbortSignal.timeout(15000) });
  const job = await queue.add('work', {}, { jobId: 'crash-1' });
  assert.equal((await claimed)[0].claimed, 'crash-1');
  const closed = once(child, 'close');
  child.kill();
  await closed;
  worker = new Worker(
    'crash-spike',
    async (item) => item.id,
    { connection, lockDuration: 1200, stalledInterval: 1000 },
    createPostgresBackend,
  );
  assert.equal(await job.waitUntilFinished(events, 20000), 'crash-1');
  console.log(JSON.stringify({ stalledWorkerRecovery: 'pass' }));
} finally {
  child?.kill();
  await worker?.close();
  await events.close();
  await queue.close();
}
