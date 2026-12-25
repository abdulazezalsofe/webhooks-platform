import type { PostgresPoolConfig } from 'bullmq';

export const queueName = 'webhook-events';
export const deliveryQueueName = 'webhook-deliveries';
export function queueConnection(databaseUrl: string): PostgresPoolConfig {
  return {
    connectionString: databaseUrl,
    schema: 'webhooks_queue',
    max: 4,
    connectionTimeoutMillis: 3000,
    keepAlive: true,
  };
}
