import test from 'node:test';
import assert from 'node:assert/strict';
import { appendIfPresent } from './index.js';
test('does not create a missing list and returns existing list length',async()=>{
  const values=['one'];
  const calls=[];
  const redis={rpushx:async(key,value)=>{calls.push([key,value]);return key==='present' ? values.push(value) : 0}};
  assert.equal(await appendIfPresent(redis,'absent','x'),0);
  assert.equal(await appendIfPresent(redis,'present','two'),2);
  assert.deepEqual(values,['one','two']);
  assert.deepEqual(calls,[['absent','x'],['present','two']]);
});
test('rejects invalid entry or length',async()=>{
  await assert.rejects(appendIfPresent({},'demo',null),TypeError);
  for(const reply of [-1,1.5,'2',Infinity])await assert.rejects(appendIfPresent({rpushx:async()=>reply},'demo','x'));
});
