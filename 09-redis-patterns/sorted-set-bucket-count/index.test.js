import test from 'node:test';
import assert from 'node:assert/strict';
import { countScoreBucket } from './index.js';

test('counts inclusive score range without retrieving members', async () => {
  const calls = [];
  const redis = { zcount: async (...args) => (calls.push(args), 12) };
  assert.equal(await countScoreBucket(redis, 'demo:leaderboard', -2.5, 100), 12);
  assert.deepEqual(calls, [['demo:leaderboard', -2.5, 100]]);
});
test('single-score bucket and empty result', async () => {
  assert.equal(await countScoreBucket({ zcount: async () => 0 }, 'demo:leaderboard', 42, 42), 0);
});
test('invalid bounds do not issue a command', async () => {
  const redis = {};
  for (const [min, max] of [[2, 1], [NaN, 0], [0, Infinity], ['1', 2]]) {
    await assert.rejects(countScoreBucket(redis, 'demo:leaderboard', min, max), TypeError);
  }
});
test('rejects malformed Redis count', async () => {
  await assert.rejects(countScoreBucket({ zcount: async () => 1.5 }, 'demo:leaderboard', 0, 100));
});
