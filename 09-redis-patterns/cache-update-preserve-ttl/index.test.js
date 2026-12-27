import test from 'node:test';
import assert from 'node:assert/strict';
import { refreshExistingCache } from './index.js';
test('uses one SET and preserves the existing deadline without creating missing keys', async () => {
  const data = new Map([['profile:1', {value: 'old', deadline: 42}]]);
  const redis = {set: async (...args) => {
    assert.deepEqual(args.slice(2), ['XX', 'KEEPTTL']);
    const item = data.get(args[0]);
    if (!item) return null;
    item.value = args[1];
    return 'OK';
  }};
  assert.equal(await refreshExistingCache(redis, 'profile:1', ''), true);
  assert.deepEqual(data.get('profile:1'), {value: '', deadline: 42});
  assert.equal(await refreshExistingCache(redis, 'profile:2', 'new'), false);
  assert.equal(data.has('profile:2'), false);
});
test('invalid input never reaches Redis', async () => {
  for (const [key, value] of [[' ', 'x'], [null, 'x'], ['x', null], ['x', 5]]) {
    await assert.rejects(refreshExistingCache({}, key, value), TypeError);
  }
});
test('rejects malformed replies and propagates connection failures', async () => {
  await assert.rejects(refreshExistingCache({set:async()=>false}, 'k', 'v'), /Unexpected/);
  await assert.rejects(refreshExistingCache({set:async()=>{throw Error('offline')}}, 'k', 'v'), /offline/);
});
