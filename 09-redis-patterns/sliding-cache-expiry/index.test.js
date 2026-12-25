import test from 'node:test';
import assert from 'node:assert/strict';
import { readAndTouch } from './index.js';

test('reads and refreshes in one command', async () => {
  const calls = [];
  const redis = { getex: async (...args) => (calls.push(args), '') };
  assert.equal(await readAndTouch(redis, 'demo:catalog:42', 90), '');
  assert.deepEqual(calls, [['demo:catalog:42', 'EX', 90]]);
});
test('preserves missing cache value', async () => {
  assert.equal(await readAndTouch({ getex: async () => null }, 'demo:missing', 15), null);
});
test('rejects invalid TTL before calling Redis and invalid replies', async () => {
  for (const seconds of [0, -1, 0.5, Infinity, '5']) {
    await assert.rejects(readAndTouch({}, 'demo:key', seconds), TypeError);
  }
  await assert.rejects(readAndTouch({ getex: async () => 1 }, 'demo:key', 5), /Unexpected GETEX/);
});
