import test from 'node:test';
import assert from 'node:assert/strict';
import { readStream } from './index.js';
test('reads strictly after a cursor and preserves repeated field names', async () => {
  const redis={xrange:async(...args)=>{assert.deepEqual(args,['demo:stream','(9-0','+','COUNT',2]); return [['10-0',['kind','a','kind','b']]];}};
  assert.deepEqual(await readStream(redis,'demo:stream','9-0',2),[{id:'10-0',pairs:[['kind','a'],['kind','b']]}]);
});
test('empty results and invalid bounds',async()=> {
  assert.deepEqual(await readStream({xrange:async()=>[]},'key'),[]);
  await assert.rejects(readStream({},'key','invalid'),TypeError);
  await assert.rejects(readStream({},'key','0-0',101),RangeError);
});

test('compares full unsigned stream IDs without losing precision', async () => {
  const rows = [['9007199254740993-0',['kind','a']], ['9007199254740993-1',['kind','b']]];
  assert.deepEqual((await readStream({xrange:async()=>rows},'key','9007199254740992-9')).map(x=>x.id), rows.map(x=>x[0]));
  await assert.rejects(readStream({xrange:async()=>rows.reverse()},'key','0-0'), /out-of-order/);
  await assert.rejects(readStream({xrange:async()=>[['9-0',['x','y']]]},'key','9-0'), /out-of-order/);
});
test('rejects invalid cursor syntax and unsigned 64-bit overflow before Redis', async () => {
  for (const cursor of ['1-0\n', '18446744073709551616-0', '0-18446744073709551616', 123]) {
    await assert.rejects(readStream({},'key',cursor), /Expected a stream ID/);
  }
});
test('rejects malformed or over-limit responses', async () => {
  for (const reply of [null, [['10-0',[]]], [['10-0',['x',1]]], [['10-0',['x','y']],['11-0',['x','y']]]]) {
    await assert.rejects(readStream({xrange:async()=>reply},'key','0-0',1), TypeError);
  }
});
