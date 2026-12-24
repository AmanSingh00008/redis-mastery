import test from 'node:test';
import assert from 'node:assert/strict';
import { recordVisitor, estimateVisitors } from './index.js';

test('adds synthetic visitor and interprets register change, not exact uniqueness', async () => {
  const calls = [];
  const redis = { pfadd: async (...args) => (calls.push(args), 1) };
  assert.deepEqual(await recordVisitor(redis, 'demo:visitors', 'anon-01'), { estimateMayHaveChanged: true });
  assert.deepEqual(calls, [['demo:visitors', 'anon-01']]);
  assert.deepEqual(await recordVisitor({ pfadd: async () => 0 }, 'demo:visitors', 'anon-01'), { estimateMayHaveChanged: false });
});
test('returns approximate count, including empty key', async () => {
  const calls = [];
  assert.equal(await estimateVisitors({ pfcount: async (...args) => (calls.push(args), 305) }, 'demo:visitors'), 305);
  assert.deepEqual(calls, [['demo:visitors']]);
  assert.equal(await estimateVisitors({ pfcount: async () => 0 }, 'demo:visitors'), 0);
});
test('rejects invalid identifiers and malformed replies', async () => {
  await assert.rejects(recordVisitor({}, 'demo:visitors', '  '), TypeError);
  await assert.rejects(recordVisitor({ pfadd: async () => 2 }, 'demo:visitors', 'anon-01'));
  await assert.rejects(estimateVisitors({ pfcount: async () => -1 }, 'demo:visitors'));
});
