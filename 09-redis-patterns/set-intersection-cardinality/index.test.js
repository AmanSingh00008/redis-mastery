import test from 'node:test';
import assert from 'node:assert/strict';
import { countOverlap } from './index.js';

test('exact overlap count uses LIMIT 0', async () => {
  const calls = [];
  const redis = { sintercard: async (...args) => (calls.push(args), 5) };
  assert.deepEqual(await countOverlap(redis, ['demo:readers', 'demo:writers']), { count: 5, possiblyCapped: false });
  assert.deepEqual(calls, [[2, 'demo:readers', 'demo:writers', 'LIMIT', 0]]);
});
test('a count at the cap signals a lower bound; below is exact', async () => {
  for (const [count, possiblyCapped] of [[20, true], [9, false], [0, false]]) {
    assert.deepEqual(await countOverlap({ sintercard: async () => count }, ['a', 'b'], 20), { count, possiblyCapped });
  }
});
test('rejects invalid keys, limits and responses', async () => {
  for (const keys of [[], ['a'], ['a', ''], ['a', 3]]) await assert.rejects(countOverlap({}, keys), TypeError);
  await assert.rejects(countOverlap({}, ['a', 'b'], -1), TypeError);
  await assert.rejects(countOverlap({ sintercard: async () => 21 }, ['a', 'b'], 20), /Unexpected/);
});
