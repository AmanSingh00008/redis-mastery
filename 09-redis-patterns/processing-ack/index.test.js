import test from 'node:test';
import assert from 'node:assert/strict';
import { acknowledgeJob } from './index.js';

test('acknowledges one completed job and makes repeated acknowledgment a no-op', async () => {
  const jobs = ['job-1', 'job-2'];
  const calls = [];
  const redis = { lrem: async (key, count, id) => {
    calls.push([key, count, id]);
    const index = jobs.indexOf(id);
    if (index < 0) return 0;
    jobs.splice(index, 1);
    return 1;
  }};
  assert.equal(await acknowledgeJob(redis, 'processing', 'job-1'), true);
  assert.equal(await acknowledgeJob(redis, 'processing', 'job-1'), false);
  assert.deepEqual(jobs, ['job-2']);
  assert.deepEqual(calls, [['processing', 1, 'job-1'], ['processing', 1, 'job-1']]);
});
test('rejects malformed input before calling Redis', async () => {
  await assert.rejects(acknowledgeJob({}, 'processing', ''), TypeError);
  await assert.rejects(acknowledgeJob({}, '', 'job'), TypeError);
});
test('propagates failures instead of pretending acknowledgment succeeded', async () => {
  await assert.rejects(acknowledgeJob({lrem: async () => { throw Error('offline'); }}, 'processing', 'job'), /offline/);
  await assert.rejects(acknowledgeJob({lrem: async () => 2}, 'processing', 'job'), /LREM/);
});
