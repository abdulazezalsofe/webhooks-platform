import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { test } from 'node:test';
import {
  captureIngress,
  ingressBodyLimit,
  type CapturedRequest,
} from '../src/modules/ingestion/ingress-capture.js';

test('ingress bounds input and preserves exact UTF-8 bytes before parsing', async () => {
  const server = createServer((req: CapturedRequest, res) =>
    captureIngress(req, res, () => {
      res.end(
        JSON.stringify({
          raw: req.ingress?.raw.toString('base64'),
          payload: req.ingress?.payload,
          received: !!req.ingress?.receivedAt,
        }),
      );
    }),
  );
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string')
    throw new Error('Missing address');
  const url = `http://127.0.0.1:${address.port}/v1/ingest/synthetic`;
  const send = (body: string, headers: Record<string, string> = {}) =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body,
    });
  try {
    const raw = '{ "message": "مرحبا" }\n';
    const valid = await send(raw);
    assert.equal(valid.status, 200);
    const captured = (await valid.json()) as {
      raw: string;
      payload: unknown;
      received: boolean;
    };
    assert.equal(captured.raw, Buffer.from(raw).toString('base64'));
    assert.deepEqual(captured.payload, { message: 'مرحبا' });
    assert(captured.received);
    assert.equal((await send('{')).status, 400);
    assert.equal((await send('x'.repeat(ingressBodyLimit + 1))).status, 413);
    assert.equal(
      (await send('{}', { 'content-type': 'text/plain' })).status,
      415,
    );
    assert.equal(
      (await send('{}', { 'content-encoding': 'gzip' })).status,
      415,
    );
    assert.equal(
      (await send('{}', { 'x-extra': 'x'.repeat(8200) })).status,
      431,
    );
    const duplicateStatus = await new Promise<number>((resolve, reject) => {
      const req = request(
        url,
        {
          method: 'POST',
          headers: [
            'Content-Type',
            'application/json',
            'X-Test',
            'a',
            'X-Test',
            'b',
          ],
        },
        (res) => {
          res.resume();
          resolve(res.statusCode ?? 0);
        },
      );
      req.on('error', reject);
      req.end('{}');
    });
    assert.equal(duplicateStatus, 400);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
