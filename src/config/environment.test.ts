import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfiguration } from './environment.js';

test('validates and normalizes configuration', () => {
  assert.deepEqual(
    loadConfiguration({ NODE_ENV: 'test', PORT: '4321', LOG_LEVEL: 'warn' }),
    {
      environment: 'test',
      port: 4321,
      host: '127.0.0.1',
      logLevel: 'warn',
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
      () => loadConfiguration(env),
      /Invalid (NODE_ENV|PORT|HOST|LOG_LEVEL)/,
    );
  }
});

test('validates explicit listening hosts and defaults to loopback', () => {
  assert.equal(loadConfiguration({}).host, '127.0.0.1');
  for (const host of ['localhost', '0.0.0.0', '::1', '::']) {
    assert.equal(loadConfiguration({ HOST: host }).host, host);
  }
  for (const host of ['', 'https://localhost', 'localhost:3000']) {
    assert.throws(() => loadConfiguration({ HOST: host }), /Invalid HOST/);
  }
});
