import test from 'node:test';
import assert from 'node:assert/strict';
import { readCacheBytes } from './index.js';

test('uses inclusive byte offsets without decoding a partial UTF-8 character', async () => {
  const raw = Buffer.from('a🚀z');
  const redis = {getrangeBuffer: async (...args) => {
    assert.deepEqual(args, ['demo:preview', 1, 3]);
    return raw.subarray(1, 4);
  }};
  assert.deepEqual(await readCacheBytes(redis, 'demo:preview', 1, 3), raw.subarray(1,4));
});
test('allows shorter or empty slices when the value is shorter or missing', async () => {
  assert.deepEqual(await readCacheBytes({getrangeBuffer:async()=>Buffer.alloc(0)},'missing',0,1),Buffer.alloc(0));
  assert.deepEqual(await readCacheBytes({getrangeBuffer:async()=>Buffer.from('a')},'short',0,3),Buffer.from('a'));
});
test('rejects invalid or excessive ranges and malformed replies', async () => {
  for (const [offset,len] of [[-1,1],[0,0],[0,4097],[1.5,1],[Number.MAX_SAFE_INTEGER,2]]) {
    await assert.rejects(readCacheBytes({},'key',offset,len),TypeError);
  }
  await assert.rejects(readCacheBytes({},' ',0,1),TypeError);
  await assert.rejects(readCacheBytes({getrangeBuffer:async()=>'abc'},'key',0,3),/Unexpected/);
  await assert.rejects(readCacheBytes({getrangeBuffer:async()=>Buffer.from('abc')},'key',0,1),/Unexpected/);
  await assert.rejects(readCacheBytes({getrangeBuffer:async()=>{throw Error('offline')}},'key',0,1),/offline/);
});
