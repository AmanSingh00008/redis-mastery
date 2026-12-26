import test from 'node:test';
import assert from 'node:assert/strict';
import { popPriorityBatch } from './index.js';

test('returns lowest-scoring members once and preserves score text', async () => {
  const jobs = ['job-low', '-2.5', 'job-next', '1'];
  const calls = [];
  const redis = { zpopmin: async (...args) => { calls.push(args); return jobs.splice(0, args[1] * 2); }};
  assert.deepEqual(await popPriorityBatch(redis, 'priority', 2), [{member: 'job-low', score: '-2.5'}, {member: 'job-next', score:'1'}]);
  assert.deepEqual(await popPriorityBatch(redis, 'priority'), []);
  assert.deepEqual(calls, [['priority', 2], ['priority', 1]]);
});
test('rejects invalid counts before sending a destructive command', async () => {
  await assert.rejects(popPriorityBatch({}, 'priority', 0), TypeError);
  await assert.rejects(popPriorityBatch({}, 'priority', 101), TypeError);
  await assert.rejects(popPriorityBatch({}, '', 1), TypeError);
});
test('rejects malformed replies and does not hide errors', async () => {
  await assert.rejects(popPriorityBatch({zpopmin: async () => ['job']}, 'priority'), /ZPOPMIN/);
  await assert.rejects(popPriorityBatch({zpopmin: async () => ['job','not-a-score']}, 'priority'), /ZPOPMIN/);
  await assert.rejects(popPriorityBatch({zpopmin: async () => { throw Error('offline'); }}, 'priority'), /offline/);
});
