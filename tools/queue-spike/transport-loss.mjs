import assert from 'node:assert/strict';
import pg from 'pg';
import { Queue, QueueEvents, Worker, createPostgresBackend } from 'bullmq';

const port = Number(process.env.SPIKE_PG_PORT);
assert(Number.isInteger(port) && port > 0);
const connection = { host: '127.0.0.1', port, user: 'postgres', password: 'synthetic_spike_only', database: process.env.SPIKE_PG_DATABASE ?? 'postgres', migrate: true };
const pool = new pg.Pool(connection);
const queue = new Queue('loss-spike', { connection }, createPostgresBackend);
let events;
let worker;
try {
  await pool.query('create table spike_dispatch (id text primary key, generation integer not null, completed boolean not null default false)');
  await pool.query("insert into spike_dispatch (id, generation) values ('intent', 1)");
  const original = await queue.add('dispatch', { intent: 'intent' }, { jobId: 'intent-1' });
  await original.remove();
  assert.equal(await queue.getJob('intent-1'), undefined);
  const { rows: [intent] } = await pool.query('update spike_dispatch set generation = generation + 1 where not completed returning id, generation');
  events = new QueueEvents('loss-spike', { connection }, createPostgresBackend);
  await events.waitUntilReady();
  const recovered = await queue.add('dispatch', { intent: intent.id }, { jobId: `${intent.id}-${intent.generation}` });
  worker = new Worker('loss-spike', async (job) => {
    const result = await pool.query('update spike_dispatch set completed = true where id = $1 and not completed returning id', [job.data.intent]);
    return result.rowCount;
  }, { connection, concurrency: 2 }, createPostgresBackend);
  assert.equal(await recovered.waitUntilFinished(events, 15000), 1);
  assert.equal((await pool.query('select completed from spike_dispatch')).rows[0].completed, true);
  const duplicate = await queue.add('dispatch', { intent: intent.id }, { jobId: 'intent-duplicate' });
  assert.equal(await duplicate.waitUntilFinished(events, 15000), 0);
  console.log(JSON.stringify({ transportLossReconciliation: 'pass', guardedDuplicate: 'pass' }));
} finally {
  await worker?.close();
  await events?.close();
  await queue.close();
  await pool.end();
}
