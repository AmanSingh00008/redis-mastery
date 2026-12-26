import test from 'node:test';
import assert from 'node:assert/strict';
import { queueDepth } from './index.js';
test('reports waiting work and empty or missing list as zero',async()=>{
  const calls=[];
  const values=[42,0];
  const redis={llen:async key=>(calls.push(key),values.shift())};
  assert.equal(await queueDepth(redis,'queue'),42);
  assert.equal(await queueDepth(redis,'missing'),0);
  assert.deepEqual(calls,['queue','missing']);
});
test('rejects malformed counts and invalid keys',async()=>{
  for(const value of [null,'2',-1,1.5,Number.MAX_SAFE_INTEGER+1])await assert.rejects(queueDepth({llen:async()=>value},'queue'),/LLEN/);
  await assert.rejects(queueDepth({},''),TypeError);
});
