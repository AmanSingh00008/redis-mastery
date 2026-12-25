import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeField } from './index.js';

test('sets a field only when absent, including existing empty strings', async () => {
  const hash = new Map([['empty','']]);
  const calls = [];
  const redis = { hsetnx: async (...args) => {
    calls.push(args);
    const [, field, value] = args;
    if (hash.has(field)) return 0;
    hash.set(field, value); return 1;
  } };
  assert.equal(await initializeField(redis, 'demo:preferences', 'theme', 'light'), true);
  assert.equal(await initializeField(redis, 'demo:preferences', 'theme', 'dark'), false);
  assert.equal(await initializeField(redis, 'demo:preferences', 'empty', 'new'), false);
  assert.equal(hash.get('theme'), 'light');
  assert.equal(hash.get('empty'), '');
  assert.deepEqual(calls[0], ['demo:preferences','theme','light']);
});
test('rejects malformed replies and non-string inputs', async () => {
  await assert.rejects(initializeField({}, 'demo', 4, 'x'), TypeError);
  await assert.rejects(initializeField({ hsetnx: async () => '1' }, 'demo','field','value'), /Unexpected/);
});
