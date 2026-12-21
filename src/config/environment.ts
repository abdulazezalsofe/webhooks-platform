import type { LogLevel } from '@nestjs/common';
import { isIP } from 'node:net';

export type AppEnvironment = 'development' | 'test' | 'production';

export interface AppConfiguration {
  environment: AppEnvironment;
  port: number;
  host: string;
  logLevel: LogLevel;
}

export class ConfigurationError extends Error {
  constructor(variable: 'NODE_ENV' | 'PORT' | 'HOST' | 'LOG_LEVEL') {
    super(`Invalid ${variable}`);
    this.name = 'ConfigurationError';
  }
}

export function loadConfiguration(env: NodeJS.ProcessEnv): AppConfiguration {
  const environment = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(environment)) {
    throw new ConfigurationError('NODE_ENV');
  }
  const portText = env.PORT ?? '3000';
  const port = Number(portText);
  if (
    !/^\d+$/.test(portText) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new ConfigurationError('PORT');
  }
  const host = env.HOST ?? '127.0.0.1';
  if (host !== 'localhost' && isIP(host) === 0) {
    throw new ConfigurationError('HOST');
  }
  const logLevel = env.LOG_LEVEL ?? 'log';
  if (
    !['error', 'warn', 'log', 'debug', 'verbose', 'fatal'].includes(logLevel)
  ) {
    throw new ConfigurationError('LOG_LEVEL');
  }
  if (environment === 'production' && ['debug', 'verbose'].includes(logLevel)) {
    throw new ConfigurationError('LOG_LEVEL');
  }
  return {
    environment: environment as AppEnvironment,
    port,
    host,
    logLevel: logLevel as LogLevel,
  };
}
