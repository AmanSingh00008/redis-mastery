import test from 'node:test';
import assert from 'node:assert/strict';
import { expireIfPersistent } from './index.js';

test('EXPIRE NX atomically sets TTL only if key has no existing expiry', async () => {
  const calls = [];
  const redis = { expire: async (...args) => (calls.push(args), 1) };
  assert.equal(await expireIfPersistent(redis, 'demo:session', 60), true);
  assert.deepEqual(calls, [['demo:session', 60, 'NX']]);
});
test('missing or already-expiring key is unchanged', async () => {
  assert.equal(await expireIfPersistent({ expire: async () => 0 }, 'demo:session', 60), false);
});
test('invalid duration never calls Redis', async () => {
  let calls = 0;
  const redis = { expire: async () => (++calls, 1) };
  for (const seconds of [0, -1, 0.5, Infinity, '3']) {
    await assert.rejects(expireIfPersistent(redis, 'demo:session', seconds), TypeError);
  }
  assert.equal(calls, 0);
});
test('rejects unexpected reply', async () => {
  await assert.rejects(expireIfPersistent({ expire: async () => 2 }, 'demo:session', 60));
});
