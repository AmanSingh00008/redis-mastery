import test from 'node:test';
import assert from 'node:assert/strict';
import { sortedCohortsOverlap } from './index.js';

test('uses a capped read and distinguishes exact below-threshold counts', async () => {
  let count=1;
  const redis={call:async (...args)=>{
    assert.deepEqual(args,['ZINTERCARD',2,'demo:{team}:scores','demo:{team}:recent','LIMIT',3]);
    return count;
  }};
  const keys=['demo:{team}:scores','demo:{team}:recent'];
  assert.deepEqual(await sortedCohortsOverlap(redis,keys,3),{count:1,reachedThreshold:false});
  count=3;
  assert.deepEqual(await sortedCohortsOverlap(redis,keys,3),{count:3,reachedThreshold:true});
  count=0;
  assert.deepEqual(await sortedCohortsOverlap(redis,keys,3),{count:0,reachedThreshold:false});
});
test('rejects invalid or repeated keys and invalid thresholds before calling Redis',async()=>{
  for(const keys of [[],['a'],['a','a'],['a',' '],Array.from({length:17},(_,i)=>String(i))]) await assert.rejects(sortedCohortsOverlap({},keys,2),TypeError);
  for(const n of [0,-1,1.5,10001,Infinity]) await assert.rejects(sortedCohortsOverlap({},['a','b'],n),TypeError);
});
test('detects malformed responses and propagates command failures',async()=>{
  for(const n of [-1,4,'2',null]) await assert.rejects(sortedCohortsOverlap({call:async()=>n},['a','b'],3),/Unexpected/);
  await assert.rejects(sortedCohortsOverlap({call:async()=>{throw Error('offline')}},['a','b'],3),/offline/);
});
