import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoalescedCacheReader } from './index.js';

test('shares one origin request and cache write per key while separating unrelated keys', async () => {
  const values = new Map();
  const loads = [];
  const writes = [];
  const read = createCoalescedCacheReader({
    get: async key => values.get(key) ?? null,
    set: async (key, value, ...args) => { writes.push([key, ...args]); values.set(key, value); },
  }, async key => { loads.push(key); return {key}; }, 15);
  assert.deepEqual(await Promise.all([read('a'), read('a'), read('b')]), [
    {value: {key:'a'},source:'origin'}, {value:{key:'a'},source:'origin'}, {value:{key:'b'},source:'origin'}
  ]);
  assert.deepEqual(loads.sort(), ['a','b']);
  assert.deepEqual(writes.sort(), [['a','EX',15],['b','EX',15]]);
  assert.deepEqual(await read('a'), {value:{key:'a'},source:'cache'});
});
test('clears a rejected in-flight load and retries without an external cache', async () => {
  let attempts = 0;
  const read = createCoalescedCacheReader({get: async () => {throw Error('offline');}, set: async () => {throw Error('offline');}}, async () => {
    attempts++;
    if (attempts === 1) throw Error('origin down');
    return false;
  });
  const failures = await Promise.allSettled([read('a'), read('a')]);
  assert.deepEqual(failures.map(x => x.status), ['rejected','rejected']);
  assert.equal(attempts, 1);
  assert.deepEqual(await read('a'), {value:false,source:'origin'});
  assert.equal(attempts,2);
});
test('validates loader, ttl, and cache key before external work', () => {
  assert.throws(() => createCoalescedCacheReader({}, null), TypeError);
  assert.throws(() => createCoalescedCacheReader({}, () => 0, 0), RangeError);
  const read = createCoalescedCacheReader({}, () => 0);
  assert.throws(() => read(' '), TypeError);
});
