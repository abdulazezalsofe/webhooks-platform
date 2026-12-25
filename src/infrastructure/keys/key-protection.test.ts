import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { KeyProtection, type KeyContext } from './key-protection.js';

test('envelope encryption binds the tenant, resource and version', async () => {
  const keys = new KeyProtection({
    kind: 'local',
    key: randomBytes(32).toString('base64'),
  });
  const context: KeyContext = {
    organizationId: 'org',
    resourceId: 'source',
    versionId: 'v1',
    purpose: 'source-hmac',
  };
  const plaintext = Buffer.from('synthetic-secret');
  const encrypted = await keys.protect(plaintext, context);
  assert(!encrypted.ciphertext.includes(plaintext));
  const recovered = await keys.reveal(encrypted, context);
  assert.deepEqual(recovered, plaintext);
  recovered.fill(0);
  for (const changed of [
    { ...context, organizationId: 'other' },
    { ...context, resourceId: 'other' },
    { ...context, versionId: 'other' },
  ]) {
    await assert.rejects(keys.reveal(encrypted, changed));
  }
  await assert.rejects(
    keys.reveal({ ...encrypted, tag: randomBytes(16) }, context),
  );
  await assert.rejects(
    new KeyProtection({ kind: 'disabled' }).protect(plaintext, context),
  );
  plaintext.fill(0);
});
