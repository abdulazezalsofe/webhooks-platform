import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';

const entry = fileURLToPath(new URL('../src/main.js', import.meta.url));

function launch(env: NodeJS.ProcessEnv, probe = false) {
  const child = spawn(
    process.execPath,
    probe
      ? [
          '--import',
          pathToFileURL(resolve('test/fixtures/shutdown-probe.mjs')).href,
          entry,
        ]
      : [entry],
    {
      env: {
        ...process.env,
        NODE_ENV: 'test',
        LOG_LEVEL: 'fatal',
        DATABASE_URL: 'postgresql://local:synthetic@127.0.0.1:5432/webhooks',
        ...env,
      },
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    },
  );
  let output = '';
  child.stdout?.on('data', (data: Buffer) => (output += data.toString()));
  child.stderr?.on('data', (data: Buffer) => (output += data.toString()));
  const exited = once(child, 'close');
  return { child, exited, output: () => output };
}

async function waitForExit(exited: Promise<unknown[]>) {
  const timeout = new AbortController();
  try {
    return await Promise.race([
      exited,
      delay(10000, undefined, { signal: timeout.signal }).then(() => {
        throw new Error('Child did not exit within 10 seconds');
      }),
    ]);
  } finally {
    timeout.abort();
  }
}

async function freePort(): Promise<number> {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert(address && typeof address !== 'string');
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}

async function waitForHttp(child: ChildProcess, port: number) {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error('Application exited before becoming ready');
    }
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`, {
        signal: AbortSignal.timeout(500),
      });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { status: 'ok' });
      return;
    } catch (error) {
      if (error instanceof assert.AssertionError) throw error;
      await delay(100);
    }
  }
  throw new Error('Application did not become ready within 10 seconds');
}

test('invalid configuration exits before listening without exposing values', async () => {
  const canary = 'synthetic-secret-invalid-port';
  const run = launch({ HOST: '127.0.0.1', PORT: canary });
  try {
    const [code] = await waitForExit(run.exited);
    assert.equal(code, 1);
    assert.match(run.output(), /Invalid PORT/);
    assert(!run.output().includes(canary));
  } finally {
    if (run.child.exitCode === null && run.child.signalCode === null) {
      run.child.kill('SIGKILL');
    }
  }
});

test('missing database configuration fails startup without exposing secrets', async () => {
  const run = launch({ HOST: '127.0.0.1', DATABASE_URL: '' });
  try {
    const [code] = await waitForExit(run.exited);
    assert.equal(code, 1);
    assert.match(run.output(), /Invalid DATABASE_URL/);
    assert(!run.output().includes('synthetic'));
  } finally {
    if (run.child.exitCode === null && run.child.signalCode === null)
      run.child.kill('SIGKILL');
  }
});

test('application starts and closes its HTTP server on shutdown', async () => {
  const port = await freePort();
  const run = launch({ HOST: '127.0.0.1', PORT: String(port) }, true);
  try {
    await waitForHttp(run.child, port);
    if (process.platform === 'win32') {
      run.child.send('shutdown');
    } else {
      run.child.kill('SIGTERM');
    }
    await waitForExit(run.exited);
    assert.match(run.output(), /HTTP_SERVER_CLOSED/);
  } finally {
    if (run.child.exitCode === null && run.child.signalCode === null) {
      run.child.kill('SIGKILL');
    }
  }
});
