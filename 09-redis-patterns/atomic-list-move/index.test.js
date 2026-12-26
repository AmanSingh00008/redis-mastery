import test from 'node:test';
import assert from 'node:assert/strict';
import { claimQueuedItem } from './index.js';
test('claims oldest queued item atomically and preserves empty payloads', async () => {
  const calls=[];
  const values=['job-1','',null];
  const redis={lmove:async(...args)=>(calls.push(args),values.shift())};
  for(const expected of ['job-1','',null]) assert.equal(await claimQueuedItem(redis,'ready','processing'),expected);
  assert.deepEqual(calls,Array.from({length:3},()=>['ready','processing','LEFT','RIGHT']));
});
test('rejects invalid keys without making a command',async()=>{
  for(const [ready,processing] of [['ready','ready'],['','processing'],['ready',' '],[null,'processing']]) {
    await assert.rejects(claimQueuedItem({},ready,processing),TypeError);
  }
});
test('propagates command errors and rejects malformed replies',async()=>{
  await assert.rejects(claimQueuedItem({lmove:async()=>[]},'ready','processing'),/LMOVE/);
  await assert.rejects(claimQueuedItem({lmove:async()=>{throw Error('offline')}},'ready','processing'),/offline/);
});
