import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { INestApplication, LogLevel } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { loadConfiguration } from './config/environment.js';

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
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    logger: quiet
      ? false
      : levels.slice(0, levels.indexOf(config.logLevel) + 1),
  });
  return app;
}
