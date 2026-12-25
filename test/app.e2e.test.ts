import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApplication } from '../src/bootstrap.js';

test('application serves the bootstrap smoke response', async () => {
  const app = await createApplication(
    {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://local:synthetic@127.0.0.1:5432/webhooks',
    },
    true,
  );
  try {
    await app.listen(0, '127.0.0.1');
    const response = await fetch(await app.getUrl());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  } finally {
    await app.close();
  }
});
