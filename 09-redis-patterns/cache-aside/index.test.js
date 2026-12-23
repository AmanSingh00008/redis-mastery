import test from 'node:test';
import assert from 'node:assert/strict';
import { getCachedJson } from './index.js';
test('serves a cached falsy value without calling origin', async () => {
  assert.deepEqual(await getCachedJson({get: async () => 'false'}, 'demo:k', () => { throw Error('unexpected'); }), {value: false, source: 'cache'});
});
test('loads on a miss and caches for exactly the configured TTL', async () => {
  const calls = [];
  const result = await getCachedJson({get: async () => null, set: async (...args) => calls.push(args)}, 'demo:k', async () => ({id: 42}), 7);
  assert.deepEqual(result, {value: {id:42}, source:'origin'});
  assert.deepEqual(calls, [['demo:k','{"id":42}','EX',7]]);
});
test('uses origin on bad cache JSON or unavailable cache and propagates origin failures', async () => {
  const redis = {get: async () => '{', set: async () => {throw Error('offline')}};
  assert.equal((await getCachedJson(redis,'demo:k',async()=>1)).value, 1);
  await assert.rejects(getCachedJson(redis,'demo:k',async()=>{throw Error('origin')}), /origin/);
  await assert.rejects(getCachedJson(redis,'demo:k',async()=>1,0), RangeError);
});
