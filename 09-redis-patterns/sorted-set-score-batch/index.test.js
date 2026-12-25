import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMemberScores } from './index.js';

test('preserves order, repeated members, zero and missing scores', async () => {
  const calls = [];
  const redis = { zmscore: async (...args) => (calls.push(args), ['0', null, '-5.25', '0']) };
  assert.deepEqual(await loadMemberScores(redis, 'demo:board', ['a', 'b', 'c', 'a']), [
    { member: 'a', score: 0 }, { member: 'b', score: null }, { member: 'c', score: -5.25 }, { member: 'a', score: 0 }
  ]);
  assert.deepEqual(calls, [['demo:board', 'a', 'b', 'c', 'a']]);
});
test('empty batch skips Redis; invalid arguments reject', async () => {
  assert.deepEqual(await loadMemberScores({}, 'demo:board', []), []);
  for (const members of ['a', ['a', 2], Array(101).fill('a')]) await assert.rejects(loadMemberScores({}, 'demo:board', members), TypeError);
});
test('rejects truncated or malformed score replies', async () => {
  for (const scores of [[], [''], ['nan'], [0]]) {
    await assert.rejects(loadMemberScores({ zmscore: async () => scores }, 'demo:board', ['a']));
  }
});
