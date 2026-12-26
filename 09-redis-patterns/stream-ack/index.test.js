import test from 'node:test';
import assert from 'node:assert/strict';
import { acknowledgeStreamMessage } from './index.js';

test('one acknowledgment removes a pending message; repeat does not count', async () => {
  const pending = new Set(['123-0', '123-1']);
  const calls = [];
  const redis = { xack: async (key, group, id) => {
    calls.push([key, group, id]);
    return Number(pending.delete(id));
  }};
  assert.equal(await acknowledgeStreamMessage(redis, 'events', 'workers', '123-0'), true);
  assert.equal(await acknowledgeStreamMessage(redis, 'events', 'workers', '123-0'), false);
  assert.deepEqual([...pending], ['123-1']);
  assert.deepEqual(calls, [['events', 'workers', '123-0'], ['events', 'workers', '123-0']]);
});
test('rejects invalid arguments without sending a command', async () => {
  for (const args of [['', 'group', '123-0'], ['events', '', '123-0'], ['events', 'group', '>'], ['events', 'group', '123-0\n']]) {
    await assert.rejects(acknowledgeStreamMessage({}, ...args), TypeError);
  }
});
test('does not hide errors or malformed replies', async () => {
  await assert.rejects(acknowledgeStreamMessage({ xack: async () => { throw Error('offline'); } }, 'events', 'group', '123-0'), /offline/);
  await assert.rejects(acknowledgeStreamMessage({ xack: async () => 2 }, 'events', 'group', '123-0'), /XACK/);
});
