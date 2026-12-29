import test from 'node:test';
import assert from 'node:assert/strict';
import { popListBatch } from './index.js';

test('requests a single atomic batch, preserving order and duplicates', async () => {
  const redis={lpop:async (...args)=>{
    assert.deepEqual(args,['demo:events',3]);
    return ['event-2','event-2',''];
  }};
  assert.deepEqual(await popListBatch(redis,'demo:events',3),['event-2','event-2','']);
});
test('normalizes missing list, accepts short replies and always uses count argument', async () => {
  assert.deepEqual(await popListBatch({lpop:async (...args)=>{assert.deepEqual(args,['key',1]);return null;}},'key',1),[]);
  assert.deepEqual(await popListBatch({lpop:async()=>['one']},'key',4),['one']);
});
test('rejects invalid count or reply and does not retry ambiguous write failures', async () => {
  for (const n of [0,101,1.5,NaN]) await assert.rejects(popListBatch({},'key',n),RangeError);
  await assert.rejects(popListBatch({},' '),TypeError);
  for (const reply of ['single',['x','y'],[1],[null]]) await assert.rejects(popListBatch({lpop:async()=>reply},'key',1),TypeError);
  let calls=0;
  await assert.rejects(popListBatch({lpop:async()=>{calls++;throw Error('lost response');}},'key',1),/lost response/);
  assert.equal(calls,1);
});
