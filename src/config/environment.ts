import type { LogLevel } from '@nestjs/common';
import { isIP } from 'node:net';

export type AppEnvironment = 'development' | 'test' | 'production';
export type KeyProtectionConfiguration =
  | { kind: 'disabled' }
  | { kind: 'local'; key: string }
  | { kind: 'aws-kms'; region: string; keyId: string };

export interface AppConfiguration {
  environment: AppEnvironment;
  port: number;
  host: string;
  logLevel: LogLevel;
  databaseUrl: string;
  keyProtection: KeyProtectionConfiguration;
}

export class ConfigurationError extends Error {
  constructor(
    variable:
      | 'NODE_ENV'
      | 'PORT'
      | 'HOST'
      | 'LOG_LEVEL'
      | 'DATABASE_URL'
      | 'KEY_PROVIDER'
      | 'LOCAL_KEY_ENCRYPTION_KEY'
      | 'AWS_REGION'
      | 'KMS_KEY_ID',
  ) {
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
  const databaseUrl = env.DATABASE_URL;
  try {
    if (!databaseUrl) throw new Error();
    const url = new URL(databaseUrl);
    if (
      !['postgres:', 'postgresql:'].includes(url.protocol) ||
      !url.hostname ||
      !/^\/[^/]+$/.test(url.pathname) ||
      url.hash ||
      [...url.searchParams.keys()].some((key) => key !== 'sslmode') ||
      url.searchParams.getAll('sslmode').length > 1 ||
      (url.searchParams.has('sslmode') &&
        !['disable', 'require', 'verify-full'].includes(
          url.searchParams.get('sslmode') ?? '',
        )) ||
      (environment === 'production' &&
        url.searchParams.get('sslmode') !== 'verify-full')
    )
      throw new Error();
  } catch {
    throw new ConfigurationError('DATABASE_URL');
  }
  const provider = env.KEY_PROVIDER ?? 'disabled';
  let keyProtection: KeyProtectionConfiguration;
  if (provider === 'local' && environment !== 'production') {
    const key = env.LOCAL_KEY_ENCRYPTION_KEY ?? '';
    if (
      !/^[A-Za-z0-9+/]{43}=$/.test(key) ||
      Buffer.from(key, 'base64').toString('base64') !== key
    )
      throw new ConfigurationError('LOCAL_KEY_ENCRYPTION_KEY');
    keyProtection = { kind: 'local', key };
  } else if (provider === 'aws-kms') {
    const region = env.AWS_REGION ?? '';
    const keyId = env.KMS_KEY_ID ?? '';
    if (!/^[a-z]{2}(?:-gov)?-[a-z]+-\d$/.test(region))
      throw new ConfigurationError('AWS_REGION');
    if (
      !/^arn:(aws|aws-us-gov):kms:[a-z0-9-]+:\d{12}:key\/[A-Za-z0-9-]+$/.test(
        keyId,
      ) ||
      keyId.split(':')[3] !== region
    )
      throw new ConfigurationError('KMS_KEY_ID');
    keyProtection = { kind: 'aws-kms', region, keyId };
  } else if (provider === 'disabled' && environment !== 'production') {
    keyProtection = { kind: 'disabled' };
  } else {
    throw new ConfigurationError('KEY_PROVIDER');
  }
  return {
    environment: environment as AppEnvironment,
    port,
    host,
    logLevel: logLevel as LogLevel,
    databaseUrl,
    keyProtection,
  };
}
