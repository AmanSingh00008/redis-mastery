import test from 'node:test';
import assert from 'node:assert/strict';
import { createKeysTogether } from './index.js';

test('creates all keys in one command or none when even one key exists', async () => {
  const values = new Map();
  const calls = [];
  const redis = {msetnx: async (...args) => {
    calls.push(args);
    for (let i = 0; i < args.length; i += 2) if (values.has(args[i])) return 0;
    for (let i = 0; i < args.length; i += 2) values.set(args[i], args[i + 1]);
    return 1;
  }};
  assert.equal(await createKeysTogether(redis, [['draft:{1}:body', ''], ['draft:{1}:version', '1']]), true);
  assert.equal(await createKeysTogether(redis, [['draft:{1}:body', 'new'], ['draft:{1}:owner', 'demo']]), false);
  assert.deepEqual([...values], [['draft:{1}:body', ''], ['draft:{1}:version', '1']]);
  assert.deepEqual(calls, [
    ['draft:{1}:body', '', 'draft:{1}:version', '1'],
    ['draft:{1}:body', 'new', 'draft:{1}:owner', 'demo'],
  ]);
});
test('rejects ambiguous or oversized requests before issuing the command', async () => {
  const redis = {msetnx: async () => assert.fail('unexpected command')};
  for (const value of [null, [], [[' ', 'v']], [['k', false]], [['k']], [['k','a'],['k','b']], Array.from({length:17}, (_, i) => [String(i),'v'])]) {
    await assert.rejects(createKeysTogether(redis, value), TypeError);
  }
});
test('rejects malformed replies and surfaces connection failures', async () => {
  await assert.rejects(createKeysTogether({msetnx:async()=>null}, [['k','v']]), /MSETNX/);
  await assert.rejects(createKeysTogether({msetnx:async()=>{throw Error('offline')}}, [['k','v']]), /offline/);
});
