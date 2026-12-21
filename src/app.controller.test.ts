import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Test } from '@nestjs/testing';
import { AppModule } from './app.module.js';
import { AppController } from './app.controller.js';

test('bootstrap controller exposes the smoke status', async () => {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  try {
    assert.deepEqual(module.get(AppController).status(), { status: 'ok' });
  } finally {
    await module.close();
  }
});
