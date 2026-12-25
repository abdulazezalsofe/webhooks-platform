import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { loadConfiguration } from '../config/environment.js';
import { DeliveryWorkerModule } from './delivery-worker.module.js';

async function main() {
  const config = loadConfiguration(process.env);
  const app = await NestFactory.createApplicationContext(
    DeliveryWorkerModule.register(config),
    { abortOnError: false, logger: ['error', 'warn'] },
  );
  app.enableShutdownHooks(['SIGINT', 'SIGTERM']);
}
void main().catch(() => {
  console.error('Delivery worker startup failed');
  process.exitCode = 1;
});
