import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleHashFields } from './index.js';

test('asks Redis for distinct field/value pairs and preserves empty or special field names', async () => {
  const redis = { hrandfield: async (...args) => {
    assert.deepEqual(args, ['demo:stock', 3, 'WITHVALUES']);
    return ['__proto__', '7', '', ''];
  }};
  assert.deepEqual(await sampleHashFields(redis, 'demo:stock', 3), [
    { field: '__proto__', value: '7' }, { field: '', value: '' }
  ]);
});
test('missing hash gives empty sample and invalid inputs never contact Redis', async () => {
  assert.deepEqual(await sampleHashFields({ hrandfield: async () => [] }, 'missing'), []);
  await assert.rejects(sampleHashFields({}, ''), TypeError);
  for (const count of [0, -1, 101, 2.5]) await assert.rejects(sampleHashFields({}, 'a', count), RangeError);
});
test('rejects odd, duplicate, excessive and non-string response data without swallowing failures', async () => {
  for (const reply of [null, ['m'], ['a', 'x', 'a', 'y'], ['a', 2], ['a','1','b','2','c','3']]) {
    await assert.rejects(sampleHashFields({ hrandfield: async () => reply }, 'a', 2), TypeError);
  }
  await assert.rejects(sampleHashFields({ hrandfield: async () => { throw Error('offline'); } }, 'a'), /offline/);
});
