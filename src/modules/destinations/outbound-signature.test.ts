import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signBytes } from './outbound-signature.service.js';

test('HMAC-SHA-256 matches RFC 4231 test case 1', () => {
  assert.equal(
    signBytes(Buffer.from('Hi There'), Buffer.alloc(20, 0x0b)),
    'sha256=b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7',
  );
});
