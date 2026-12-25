import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { INestApplication, LogLevel } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { loadConfiguration } from './config/environment.js';
import { captureIngress } from './modules/ingestion/ingress-capture.js';

export async function createApplication(
  env: NodeJS.ProcessEnv,
  quiet = false,
): Promise<INestApplication> {
  const config = loadConfiguration(env);
  const levels: LogLevel[] = [
    'fatal',
    'error',
    'warn',
    'log',
    'debug',
    'verbose',
  ];
  const app = await NestFactory.create(AppModule.register(config), {
    abortOnError: false,
    logger: quiet
      ? false
      : levels.slice(0, levels.indexOf(config.logLevel) + 1),
  });
  app.use('/v1/ingest', captureIngress);
  return app;
}
