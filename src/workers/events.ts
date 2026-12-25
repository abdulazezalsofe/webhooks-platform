import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { loadConfiguration } from '../config/environment.js';
import { EventWorkerModule } from './event-worker.module.js';

async function main() {
  const config = loadConfiguration(process.env);
  const app = await NestFactory.createApplicationContext(
    EventWorkerModule.register(config.databaseUrl),
    { abortOnError: false, logger: ['error', 'warn'] },
  );
  app.enableShutdownHooks(['SIGINT', 'SIGTERM']);
}
void main().catch(() => {
  console.error('Event worker startup failed');
  process.exitCode = 1;
});
