import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { matchesSignature } from './signature.service.js';

test('HMAC verifies exact bytes and rejects malformed signatures', () => {
  const key = randomBytes(32);
  const raw = Buffer.from('{ "a": 1 }');
  const signature =
    'sha256=' + createHmac('sha256', key).update(raw).digest('hex');
  assert(matchesSignature(raw, key, signature));
  assert(!matchesSignature(Buffer.from('{"a":1}'), key, signature));
  assert(!matchesSignature(raw, key, signature + '0'));
  assert(!matchesSignature(raw, randomBytes(32), signature));
  key.fill(0);
});
