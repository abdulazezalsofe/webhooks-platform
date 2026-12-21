import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Test } from '@nestjs/testing';
import { Consumer, Dependency } from './fixtures/injection.fixture.js';

test('emits constructor metadata and injects a real Nest provider', async () => {
  assert.deepEqual(Reflect.getMetadata('design:paramtypes', Consumer), [
    Dependency,
  ]);
  const module = await Test.createTestingModule({
    providers: [Dependency, Consumer],
  }).compile();
  try {
    assert.equal(module.get(Consumer).dependency, module.get(Dependency));
  } finally {
    await module.close();
  }
});
