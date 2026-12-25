import { Worker, createPostgresBackend } from 'bullmq';

const worker = new Worker(
  'crash-spike',
  async (job) => {
    process.send?.({ claimed: job.id });
    await new Promise(() => {});
  },
  {
    connection: {
      host: '127.0.0.1',
      port: Number(process.env.SPIKE_PG_PORT),
      user: 'postgres',
      password: 'synthetic_spike_only',
      database: process.env.SPIKE_PG_DATABASE ?? 'postgres',
    },
    lockDuration: 1200,
    stalledInterval: 1000,
  },
  createPostgresBackend,
);
worker.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
