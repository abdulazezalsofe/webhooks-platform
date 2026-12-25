import 'reflect-metadata';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { BullModule, Processor, WorkerHost, QueueEventsHost, QueueEventsListener, OnQueueEvent, getQueueToken } from '@nestjs/bullmq';
import { createPostgresBackend, QueueEvents } from 'bullmq';
import pg from 'pg';

const connection = {
  host: '127.0.0.1',
  port: Number(process.env.SPIKE_PG_PORT),
  user: 'postgres',
  password: 'synthetic_spike_only',
  database: process.env.SPIKE_PG_DATABASE ?? 'postgres',
  migrate: true,
};
assert(Number.isInteger(connection.port) && connection.port > 0);
const pool = new pg.Pool(connection);
let app;
let events;
try {
  await pool.query('select version()');
  class Consumer extends WorkerHost {
    async process(job) {
      return { id: job.id, value: job.data.value };
    }
  }
  let completed;
  const observed = new Promise((resolve) => { completed = resolve; });
  class Listener extends QueueEventsHost {
    onCompleted(event) { if (event.jobId === 'stable-1') completed(event.jobId); }
  }
  QueueEventsListener('spike')(Listener);
  OnQueueEvent('completed')(Listener.prototype, 'onCompleted', Object.getOwnPropertyDescriptor(Listener.prototype, 'onCompleted'));
  Processor('spike')(Consumer);
  class SpikeModule {}
  Module({
    imports: [
      BullModule.forRoot({ connection, backendFactory: createPostgresBackend }),
      BullModule.registerQueue({ name: 'spike' }),
    ],
    providers: [Consumer, Listener],
  })(SpikeModule);
  app = await NestFactory.createApplicationContext(SpikeModule, { logger: false, abortOnError: false });
  const queue = app.get(getQueueToken('spike'));
  await app.get(Listener).queueEvents.waitUntilReady();
  events = new QueueEvents('spike', { connection }, createPostgresBackend);
  await events.waitUntilReady();
  const job = await queue.add('work', { value: 42 }, { jobId: 'stable-1' });
  assert.deepEqual(await job.waitUntilFinished(events, 15000), { id: 'stable-1', value: 42 });
  assert.equal(await Promise.race([observed, delay(15000, null, { ref: false })]), 'stable-1');
  await queue.add('work', { value: 42 }, { jobId: 'stable-1' });
  assert.equal(await (await queue.getJob('stable-1')).getState(), 'completed');
  const started = Date.now();
  const delayed = await queue.add('work', { value: 7 }, { jobId: 'delayed-1', delay: 1000 });
  assert.deepEqual(await delayed.waitUntilFinished(events, 15000), { id: 'delayed-1', value: 7 });
  assert(Date.now() - started >= 900);
  await pool.query('create table spike_intent (id text primary key, due boolean not null)');
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query("insert into spike_intent values ('rolled-back', true)");
    await client.query('rollback');
  } finally {
    client.release();
  }
  assert.equal((await pool.query('select count(*)::int as n from spike_intent')).rows[0].n, 0);
  await pool.query("insert into spike_intent values ('reconcile-1', true)");
  const due = (await pool.query('select id from spike_intent where due')).rows;
  const recovered = await queue.add('work', { value: 9 }, { jobId: due[0].id });
  assert.deepEqual(await recovered.waitUntilFinished(events, 15000), { id: 'reconcile-1', value: 9 });
  await delay(50);
  console.log(JSON.stringify({ factory: 'pass', delayed: 'pass', duplicateJobId: 'pass', rollback: 'pass', reconciliationSignal: 'pass' }));
} finally {
  await events?.close();
  await app?.close();
  await pool.end();
}
