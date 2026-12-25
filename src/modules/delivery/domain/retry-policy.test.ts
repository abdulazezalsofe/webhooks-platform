import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retryDecision, maxAgeMs } from './retry-policy.js';

test('retry classification, bounds and Retry-After follow the approved policy', () => {
  const result = { status: 429, retryAfter: '60', latencyMs: 20 };
  assert.deepEqual(
    retryDecision(result, 1, 0, 0, () => 0.5),
    { state: 'retry_wait', delayMs: 60000 },
  );
  assert.deepEqual(
    retryDecision(result, 1, maxAgeMs - 1000, 0, () => 0),
    { state: 'dlq' },
  );
  assert.deepEqual(
    retryDecision({ error: 'tls', latencyMs: 0 }, 1, 0, 0, () => 0),
    { state: 'failed_final' },
  );
  assert.deepEqual(
    retryDecision({ status: 302, latencyMs: 0 }, 1, 0, 0, () => 0),
    { state: 'failed_final' },
  );
  assert.deepEqual(
    retryDecision({ error: 'unknown', latencyMs: 0 }, 5, 0, 0, () => 0),
    { state: 'dlq' },
  );
  assert.deepEqual(
    retryDecision({ status: 200, latencyMs: 0 }, 1, 0, 0, () => 0),
    { state: 'succeeded' },
  );
});
