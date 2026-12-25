import { Module, type DynamicModule } from '@nestjs/common';
import {
  BullModule,
  Processor,
  WorkerHost,
  type BullRootModuleOptions,
} from '@nestjs/bullmq';
import { createPostgresBackend, type Job } from 'bullmq';
import type { AppConfiguration } from '../config/environment.js';
import { DatabaseModule } from '../infrastructure/database/database.module.js';
import { KeyProtectionModule } from '../infrastructure/keys/key-protection.module.js';
import {
  deliveryQueueName,
  queueConnection,
} from '../infrastructure/queue/queue-connection.js';
import type { WorkSignal } from '../infrastructure/queue/outbox-relay.js';
import { DestinationsModule } from '../modules/destinations/destinations.module.js';
import {
  DeliveryExecutor,
  DeliveryTransport,
} from '../modules/delivery/delivery-executor.js';

@Processor(deliveryQueueName, { concurrency: 4 })
export class DeliveryProcessor extends WorkerHost {
  constructor(private readonly executor: DeliveryExecutor) {
    super();
  }
  async process(job: Job<WorkSignal>): Promise<void> {
    if (job.name !== 'delivery.ready') throw new Error('Invalid job type');
    await this.executor.execute(job.data);
  }
}
@Module({})
export class DeliveryWorkerModule {
  static register(config: AppConfiguration): DynamicModule {
    const options = {
      connection: queueConnection(config.databaseUrl),
      backendFactory: createPostgresBackend,
    } as unknown as BullRootModuleOptions;
    return {
      module: DeliveryWorkerModule,
      imports: [
        DatabaseModule.register(config.databaseUrl),
        KeyProtectionModule.register(config.keyProtection),
        DestinationsModule,
        BullModule.forRoot(options),
        BullModule.registerQueue({ name: deliveryQueueName }),
      ],
      providers: [DeliveryExecutor, DeliveryTransport, DeliveryProcessor],
    };
  }
}
