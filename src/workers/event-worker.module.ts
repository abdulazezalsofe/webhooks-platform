import { Module, type DynamicModule } from '@nestjs/common';
import {
  BullModule,
  Processor,
  WorkerHost,
  type BullRootModuleOptions,
} from '@nestjs/bullmq';
import { createPostgresBackend, type Job } from 'bullmq';
import { DatabaseModule } from '../infrastructure/database/database.module.js';
import {
  queueConnection,
  queueName,
} from '../infrastructure/queue/queue-connection.js';
import type { WorkSignal } from '../infrastructure/queue/outbox-relay.js';
import { FanoutService } from '../modules/routing/fanout.service.js';

@Processor(queueName, { concurrency: 4 })
export class EventProcessor extends WorkerHost {
  constructor(private readonly fanout: FanoutService) {
    super();
  }
  async process(job: Job<WorkSignal>): Promise<void> {
    if (job.name !== 'event.accepted') throw new Error('Invalid job type');
    await this.fanout.process(job.data);
  }
}

@Module({})
export class EventWorkerModule {
  static register(url: string): DynamicModule {
    // Nest's public option type defaults to Redis, while the factory accepts PostgreSQL options.
    const options = {
      connection: queueConnection(url),
      backendFactory: createPostgresBackend,
    } as unknown as BullRootModuleOptions;
    return {
      module: EventWorkerModule,
      imports: [
        DatabaseModule.register(url),
        BullModule.forRoot(options),
        BullModule.registerQueue({ name: queueName }),
      ],
      providers: [FanoutService, EventProcessor],
    };
  }
}
