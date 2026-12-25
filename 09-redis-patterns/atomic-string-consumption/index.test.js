import test from 'node:test';
import assert from 'node:assert/strict';
import { consumePendingDraft } from './index.js';

test('consumes synthetic draft using one command and preserves empty strings', async () => {
  const calls = [];
  const redis = { getdel: async (...args) => (calls.push(args), '') };
  assert.equal(await consumePendingDraft(redis, 'demo:draft'), '');
  assert.deepEqual(calls, [['demo:draft']]);
});
test('simulated competing consumers cannot both get the same draft', async () => {
  let value = 'draft';
  const redis = { getdel: async () => { const result = value; value = null; return result; } };
  assert.deepEqual(await Promise.all([consumePendingDraft(redis, 'demo:draft'), consumePendingDraft(redis, 'demo:draft')]), ['draft', null]);
});
test('rejects malformed result', async () => {
  await assert.rejects(consumePendingDraft({ getdel: async () => 1 }, 'demo:draft'), /Unexpected GETDEL/);
});
