import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

test('domain boundary checker accepts local domain imports and rejects infrastructure', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'webhooks-boundaries-'));
  try {
    const domain = path.join(root, 'example', 'domain');
    await mkdir(domain, { recursive: true });
    const file = path.join(domain, 'model.ts');
    const check = () =>
      spawnSync(process.execPath, ['scripts/check-boundaries.mjs', root], {
        encoding: 'utf8',
      });
    await writeFile(file, "export { Value } from './value.js';\n");
    assert.equal(check().status, 0);
    await writeFile(
      file,
      "import { Injectable } from '@nestjs/common';\nexport * from '../infrastructure/store.js';\nconst mode = process.env.MODE;\n",
    );
    const result = check();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /@nestjs\/common/);
    assert.match(result.stderr, /infrastructure/);
    assert.match(result.stderr, /process\.env/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
