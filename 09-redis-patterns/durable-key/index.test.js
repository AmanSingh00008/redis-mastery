import test from 'node:test';
import assert from 'node:assert/strict';
import { removeExpiry } from './index.js';
test('distinguishes removed expiry from no change',async()=>{
  const calls=[];
  const values=[1,0];
  const redis={persist:async key=>(calls.push(key),values.shift())};
  assert.equal(await removeExpiry(redis,'draft'),true);
  assert.equal(await removeExpiry(redis,'draft'),false);
  assert.deepEqual(calls,['draft','draft']);
});
test('rejects malformed replies and does not send invalid keys',async()=>{
  for(const result of [null,'1',2,-1,true])await assert.rejects(removeExpiry({persist:async()=>result},'draft'),/PERSIST/);
  await assert.rejects(removeExpiry({},' '),TypeError);
});
