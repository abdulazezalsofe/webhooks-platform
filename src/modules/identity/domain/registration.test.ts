import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRegistration } from './registration.js';

test('registration normalizes identity and rejects invalid input', () => {
  const input = {
    email: ' User@Example.com ',
    password: 'synthetic test password',
    organizationName: ' Example ',
  };
  assert.deepEqual(parseRegistration(input), {
    ...input,
    email: 'user@example.com',
    organizationName: 'Example',
  });
  for (const value of [
    null,
    [],
    {},
    { ...input, email: 'invalid' },
    { ...input, password: 'short' },
    { ...input, organizationName: ' ' },
    { ...input, password: 'x'.repeat(513) },
  ]) {
    assert.equal(parseRegistration(value), undefined);
  }
});
