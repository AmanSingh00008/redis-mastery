import test from 'node:test';
import assert from 'node:assert/strict';
import { topScores } from './index.js';
test('returns ordered, numeric scores and caps Redis range', async () => {
  const redis={zrevrange:async(...args)=>{assert.deepEqual(args,['demo:score',0,1,'WITHSCORES']);return ['a','12.5','b','3'];}};
  assert.deepEqual(await topScores(redis,'demo:score',2),[{member:'a',score:12.5,position:1},{member:'b',score:3,position:2}]);
});
test('empty and corrupt replies are distinguished', async () => {
  assert.deepEqual(await topScores({zrevrange:async()=>[]},'key'),[]);
  await assert.rejects(topScores({zrevrange:async()=>['a','']},'key'),TypeError);
  await assert.rejects(topScores({},'key',101),RangeError);
});
