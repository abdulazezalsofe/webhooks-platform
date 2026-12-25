import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfiguration } from './environment.js';

const databaseUrl = 'postgresql://local:synthetic@127.0.0.1:5432/webhooks';

test('validates and normalizes configuration', () => {
  assert.deepEqual(
    loadConfiguration({
      NODE_ENV: 'test',
      PORT: '4321',
      LOG_LEVEL: 'warn',
      DATABASE_URL: databaseUrl,
    }),
    {
      environment: 'test',
      port: 4321,
      host: '127.0.0.1',
      logLevel: 'warn',
      databaseUrl,
      keyProtection: { kind: 'disabled' },
    },
  );
});

test('rejects invalid configuration without exposing values', () => {
  for (const env of [
    { NODE_ENV: 'unknown' },
    { PORT: '0' },
    { PORT: '65536' },
    { PORT: 'secret' },
    { HOST: 'invalid' },
    { LOG_LEVEL: 'invalid' },
    { NODE_ENV: 'production', LOG_LEVEL: 'debug' },
  ]) {
    assert.throws(
      () => loadConfiguration({ DATABASE_URL: databaseUrl, ...env }),
      /Invalid (NODE_ENV|PORT|HOST|LOG_LEVEL)/,
    );
  }
});

test('validates explicit listening hosts and defaults to loopback', () => {
  assert.equal(
    loadConfiguration({ DATABASE_URL: databaseUrl }).host,
    '127.0.0.1',
  );
  for (const host of ['localhost', '0.0.0.0', '::1', '::']) {
    assert.equal(
      loadConfiguration({ HOST: host, DATABASE_URL: databaseUrl }).host,
      host,
    );
  }
  for (const host of ['', 'https://localhost', 'localhost:3000']) {
    assert.throws(
      () => loadConfiguration({ HOST: host, DATABASE_URL: databaseUrl }),
      /Invalid HOST/,
    );
  }
});

test('requires a valid database URL and never includes its value in errors', () => {
  for (const value of [
    undefined,
    '',
    'https://secret',
    'postgresql://secret',
    'postgresql://host/db?password=secret',
    'postgresql://host/db#secret',
  ]) {
    assert.throws(
      () => loadConfiguration({ DATABASE_URL: value }),
      (error: unknown) => {
        assert(error instanceof Error);
        assert.equal(error.message, 'Invalid DATABASE_URL');
        return true;
      },
    );
  }
  assert.throws(
    () =>
      loadConfiguration({ NODE_ENV: 'production', DATABASE_URL: databaseUrl }),
    /Invalid DATABASE_URL/,
  );
  assert.equal(
    loadConfiguration({
      NODE_ENV: 'production',
      DATABASE_URL: `${databaseUrl}?sslmode=verify-full`,
      KEY_PROVIDER: 'aws-kms',
      AWS_REGION: 'us-east-1',
      KMS_KEY_ID: 'arn:aws:kms:us-east-1:123456789012:key/synthetic-key',
    }).environment,
    'production',
  );
});
