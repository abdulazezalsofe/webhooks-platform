import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allowedHeaders, publicAddress, safeTarget } from './safe-target.js';

test('outbound target rejects private, special and mixed DNS addresses', async () => {
  for (const address of [
    '127.0.0.1',
    '10.0.0.1',
    '169.254.169.254',
    '100.64.0.1',
    '192.168.1.1',
    '198.18.0.1',
    '224.0.0.1',
    '::1',
    '::ffff:127.0.0.1',
    'fe80::1',
    'fc00::1',
    '2001:db8::1',
    '2002:7f00:1::',
  ])
    assert(!publicAddress(address), address);
  assert(publicAddress('8.8.8.8'));
  assert(publicAddress('2606:4700:4700::1111'));
  for (const url of [
    'http://example.com',
    'https://user@example.com',
    'https://127.1',
    'https://0x7f000001',
    'https://example.com:444',
    'https://localhost',
  ])
    await assert.rejects(safeTarget(url));
  await assert.rejects(
    safeTarget('https://example.com', async () => [
      { address: '8.8.8.8', family: 4 },
      { address: '127.0.0.1', family: 4 },
    ]),
  );
  assert.equal(
    (
      await safeTarget('https://example.com', async () => [
        { address: '8.8.8.8', family: 4 },
      ])
    ).addresses.length,
    1,
  );
  assert.deepEqual(allowedHeaders({ 'X-Custom': 'value' }), {
    'x-custom': 'value',
  });
  for (const headers of [
    { Authorization: 'x' },
    { 'x-webhooks-signature': 'x' },
    { 'x-custom': 'bad\r\nvalue' },
  ])
    assert.throws(() => allowedHeaders(headers));
});
