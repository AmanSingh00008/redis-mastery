import test from 'node:test';
import assert from 'node:assert/strict';
import { pendingStreamPage } from './index.js';

test('preserves pending delivery metadata and uses exclusive continuation', async () => {
  const calls = [];
  const redis = { xpending: async (...args) => {
    calls.push(args);
    return args[2] === '-' ? [['100-0', 'worker-a', 1500, 0]] : [];
  }};
  assert.deepEqual(await pendingStreamPage(redis, 'events', 'workers', 1), {
    messages: [{id: '100-0', consumer: 'worker-a', idleMs: 1500, deliveryCount: 0}], nextCursor: '100-0'
  });
  assert.deepEqual(await pendingStreamPage(redis, 'events', 'workers', 1, '100-0'), {messages: [], nextCursor: null});
  assert.deepEqual(calls, [['events', 'workers', '-', '+', 1], ['events', 'workers', '(100-0', '+', 1]]);
});
test('rejects invalid bounds or cursor before querying', async () => {
  await assert.rejects(pendingStreamPage({}, 'events', 'workers', 101), TypeError);
  await assert.rejects(pendingStreamPage({}, 'events', 'workers', 0), TypeError);
  await assert.rejects(pendingStreamPage({}, 'events', 'workers', 1, '>'), TypeError);
});
test('rejects malformed replies and propagates service failure', async () => {
  await assert.rejects(pendingStreamPage({xpending: async () => [['100-0','worker-a',-1,1]]}, 'events', 'workers'), /XPENDING/);
  await assert.rejects(pendingStreamPage({xpending: async () => { throw Error('NOGROUP'); }}, 'events', 'workers'), /NOGROUP/);
});
