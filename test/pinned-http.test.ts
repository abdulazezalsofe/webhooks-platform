import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { createServer, request } from 'node:https';
import { test } from 'node:test';
import {
  pinnedOptions,
  postPinned,
  TransportError,
} from '../src/infrastructure/http/pinned-http.js';
import { safeTarget } from '../src/infrastructure/http/safe-target.js';

// Generate an ephemeral self-signed certificate in memory for the local test.
function certificate() {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  const der = (tag: number, ...parts: Buffer[]) => {
    const body = Buffer.concat(parts),
      n = body.length;
    const length =
      n < 128
        ? Buffer.from([n])
        : n < 256
          ? Buffer.from([0x81, n])
          : Buffer.from([0x82, n >> 8, n & 255]);
    return Buffer.concat([Buffer.from([tag]), length, body]);
  };
  const seq = (...b: Buffer[]) => der(0x30, ...b);
  const oid = (hex: string) => der(0x06, Buffer.from(hex, 'hex'));
  const bit = (b: Buffer) => der(0x03, Buffer.from([0]), b);
  const algorithm = seq(oid('2a864886f70d01010b'), der(0x05));
  const name = seq(
    der(0x31, seq(oid('550403'), der(0x0c, Buffer.from('correct.example')))),
  );
  const validity = seq(
    der(0x17, Buffer.from('200101000000Z')),
    der(0x17, Buffer.from('490101000000Z')),
  );
  const extensions = der(
    0xa3,
    seq(
      seq(
        oid('551d13'),
        der(0x01, Buffer.from([0xff])),
        der(0x04, seq(der(0x01, Buffer.from([0xff])))),
      ),
      seq(
        oid('551d11'),
        der(0x04, seq(der(0x82, Buffer.from('correct.example')))),
      ),
    ),
  );
  const tbs = seq(
    der(0xa0, der(0x02, Buffer.from([2]))),
    der(0x02, Buffer.from([1])),
    algorithm,
    name,
    validity,
    name,
    publicKey.export({ type: 'spki', format: 'der' }),
    extensions,
  );
  const cert = seq(tbs, algorithm, bit(sign('RSA-SHA256', tbs, privateKey)));
  const pem =
    '-----BEGIN CERTIFICATE-----\n' +
    cert
      .toString('base64')
      .match(/.{1,64}/g)!
      .join('\n') +
    '\n-----END CERTIFICATE-----\n';
  return {
    cert: pem,
    key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  };
}

test('DNS revalidation denies rebinding and pinned HTTPS verifies the original hostname', async () => {
  const input = {
    url: 'https://correct.example/path',
    body: Buffer.from('{}'),
    headers: {},
    keyId: 'synthetic',
    signature: 'synthetic',
  };
  await safeTarget(input.url, async () => [{ address: '8.8.8.8', family: 4 }]);
  await assert.rejects(
    postPinned(input, async () => [{ address: '127.0.0.1', family: 4 }]),
    (e: unknown) => e instanceof TransportError && e.kind === 'unsafe_target',
  );
  const credentials = certificate();
  const server = createServer(credentials, (_req, res) => {
    res.writeHead(302, { location: 'https://other.example/' });
    res.end();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string')
    throw new Error('Missing address');
  const call = (hostname: string) =>
    new Promise<number>((resolve, reject) => {
      // Override the address and port only in this local TLS test.
      const options = pinnedOptions(
        new URL(`https://${hostname}/path`),
        { address: '127.0.0.1', family: 4 },
        input,
        new AbortController().signal,
      );
      const req = request(
        { ...options, port: address.port, ca: credentials.cert },
        (res) => {
          res.resume();
          res.on('end', () => resolve(res.statusCode ?? 0));
        },
      );
      req.on('error', reject);
      req.end(input.body);
    });
  try {
    assert.equal(await call('correct.example'), 302);
    await assert.rejects(
      call('wrong.example'),
      (e: unknown) =>
        (e as NodeJS.ErrnoException).code === 'ERR_TLS_CERT_ALTNAME_INVALID',
    );
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((e) => (e ? reject(e) : resolve())),
    );
  }
});
