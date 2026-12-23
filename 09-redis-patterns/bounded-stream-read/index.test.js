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
