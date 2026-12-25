import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import pg from 'pg';
import { Queue, QueueEvents, Worker, createPostgresBackend, runMigrations, assertSchemaCompatibility } from 'bullmq';

const port = Number(process.env.SPIKE_PG_PORT);
assert(Number.isInteger(port) && port > 0);
const connection = { host: '127.0.0.1', port, user: 'postgres', password: 'synthetic_spike_only', database: process.env.SPIKE_PG_DATABASE ?? 'postgres', max: 4, connectionTimeoutMillis: 3000 };
const pool = new pg.Pool(connection);
// Local development qualification only. These are not production SLOs.
const budgets = { insertP95Ms: 500, poolWaitP95Ms: 250, queueLagP95Ms: 1000, sampledConnections: 25 };
const monitor = new pg.Client(connection);
let sampler;
let peakConnections = 0;
let queue, worker, events;
try {
  const client = await pool.connect();
  try {
    await assert.rejects(assertSchemaCompatibility(client, 'spike_schema'), { name: 'SchemaMigrationRequiredError' });
    const version = await runMigrations(client, 'spike_schema');
    assert(version > 0);
    assert.equal(await runMigrations(client, 'spike_schema'), version);
    await client.query('begin');
    try {
      await client.query('update spike_schema.migration set min_client_version = 999');
      await assert.rejects(assertSchemaCompatibility(client, 'spike_schema'), { name: 'SchemaVersionMismatchError' });
    } finally {
      await client.query('rollback');
    }
  } finally { client.release(); }
  await pool.query('create table spike_load (id integer primary key, accepted_at timestamptz not null default clock_timestamp())');
  const before = (await pool.query('select blks_read, blks_hit from pg_stat_database where datname = current_database()')).rows[0];
  const options = { ...connection, schema: 'spike_schema' };
  queue = new Queue('load-spike', { connection: options }, createPostgresBackend);
  events = new QueueEvents('load-spike', { connection: options }, createPostgresBackend);
  await events.waitUntilReady();
  const lags = [], insertTimes = [], poolWaits = [];
  await monitor.connect();
  const sample = async () => {
    const result = await monitor.query('select count(*)::int as n from pg_stat_activity where datname = current_database()');
    peakConnections = Math.max(peakConnections, result.rows[0].n);
  };
  await sample();
  sampler = setInterval(() => { void sample().catch(() => {}); }, 50);
  worker = new Worker('load-spike', async (job) => {
    lags.push(Date.now() - job.data.enqueuedAt);
  }, { connection: options, concurrency: 4 }, createPostgresBackend);
  const jobs = [];
  for (let batch = 0; batch < 10; batch++) {
    await Promise.all(Array.from({ length: 10 }, async (_, offset) => {
      const id = batch * 10 + offset;
      const start = performance.now();
      const client = await pool.connect();
      poolWaits.push(performance.now() - start);
      try { await client.query('insert into spike_load (id) values ($1)', [id]); }
      finally { client.release(); }
      insertTimes.push(performance.now() - start);
      jobs.push(await queue.add('work', { enqueuedAt: Date.now() }, { jobId: `load-${id}`, attempts: 1 }));
    }));
  }
  for (let index = 0; index < jobs.length; index += 5) {
    await Promise.all(jobs.slice(index, index + 5).map((job) => job.waitUntilFinished(events, 30000)));
  }
  assert.equal(lags.length, 100);
  const connections = (await pool.query('select count(*)::int as n from pg_stat_activity where datname = current_database()')).rows[0].n;
  const after = (await pool.query('select blks_read, blks_hit from pg_stat_database where datname = current_database()')).rows[0];
  const p95 = (values) => Math.round(values.sort((a, b) => a - b)[Math.ceil(values.length * .95) - 1]);
  await sample();
  const measurements = { insertP95Ms: p95(insertTimes), poolWaitP95Ms: p95(poolWaits), queueLagP95Ms: p95(lags), sampledConnections: peakConnections };
  for (const [metric, limit] of Object.entries(budgets)) assert(measurements[metric] <= limit, `${metric} exceeds local budget`);
  console.log(JSON.stringify({ freshSchemaAndNoop: 'pass', incompatibleClient: 'pass', localBudget: 'pass', jobs: lags.length, ...measurements, connectionsAtSample: connections, sharedBlocksReadDelta: Number(after.blks_read) - Number(before.blks_read), sharedBlocksHitDelta: Number(after.blks_hit) - Number(before.blks_hit) }));
} finally {
  clearInterval(sampler);
  await monitor.end();
  await worker?.close();
  await events?.close();
  await queue?.close();
  await pool.end();
}
