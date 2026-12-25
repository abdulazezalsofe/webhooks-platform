import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashPassword, verifyPassword } from './password.js';

test('Argon2id verifiers use unique salts and reject invalid or incorrect values', async () => {
  const password = 'synthetic test password';
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert(!first.includes(password));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword('incorrect password', first), false);
  assert.equal(
    await verifyPassword(password, 'argon2id:v1:invalid:invalid'),
    false,
  );
});
