import { Logger } from '@nestjs/common';
import {
  Queue,
  createPostgresBackend,
  type PostgresQueueBackend,
  type PostgresConnectionOptions,
} from 'bullmq';
import { OutboxRepository, validSignal } from './outbox.repository.js';
import {
  deliveryQueueName,
  queueConnection,
  queueName,
} from './queue-connection.js';

export type WorkSignal = {
  outboxId: string;
  organizationId: string;
  eventId?: string;
  deliveryId?: string;
  version: number;
};
type WorkQueue = Queue<
  WorkSignal,
  void,
  string,
  WorkSignal,
  void,
  string,
  PostgresQueueBackend,
  PostgresConnectionOptions
>;

export class OutboxRelay {
  private readonly queue: WorkQueue;
  private readonly deliveries: WorkQueue;
  private readonly logger = new Logger(OutboxRelay.name);
  constructor(
    private readonly outbox: OutboxRepository,
    databaseUrl: string,
  ) {
    this.queue = new Queue(
      queueName,
      {
        connection: queueConnection(databaseUrl),
        defaultJobOptions: {
          attempts: 1,
          removeOnComplete: { age: 3600, count: 10000 },
          removeOnFail: { age: 86400, count: 10000 },
        },
      },
      createPostgresBackend,
    );
    this.queue.on('error', () => this.logger.error('Queue connection error'));
    this.deliveries = new Queue(
      deliveryQueueName,
      {
        connection: queueConnection(databaseUrl),
        defaultJobOptions: {
          attempts: 1,
          removeOnComplete: { age: 3600, count: 10000 },
          removeOnFail: { age: 86400, count: 10000 },
        },
      },
      createPostgresBackend,
    );
    this.deliveries.on('error', () =>
      this.logger.error('Delivery queue connection error'),
    );
  }
  async tick(): Promise<number> {
    const rows = await this.outbox.claim();
    for (const row of rows) {
      if (!validSignal(row)) {
        await this.outbox.release(row.id, row.lease_token, true);
        this.logger.error('Invalid outbox message quarantined');
        continue;
      }
      try {
        const queue =
          row.message_type === 'delivery.ready' ? this.deliveries : this.queue;
        await queue.add(
          row.message_type,
          {
            outboxId: row.id,
            organizationId: row.organization_id,
            eventId: row.event_id ?? undefined,
            deliveryId: row.delivery_id ?? undefined,
            version: row.schema_version,
          },
          { jobId: row.id },
        );
        await this.outbox.acknowledge(row.id, row.lease_token);
      } catch {
        this.logger.warn('Outbox publication failed');
        await this.outbox.release(row.id, row.lease_token);
      }
    }
    return rows.length;
  }
  async close(): Promise<void> {
    await this.queue.close();
    await this.deliveries.close();
  }
}
