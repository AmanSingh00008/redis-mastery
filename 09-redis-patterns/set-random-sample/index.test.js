import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleMembers } from './index.js';
test('uses positive count, permits fewer members and handles missing set',async()=>{
 const calls=[];
 const redis={srandmember:async(...args)=>(calls.push(args),['a','b'])};
 assert.deepEqual(await sampleMembers(redis,'demo:set',3),['a','b']);
 assert.deepEqual(calls,[['demo:set',3]]);
 assert.deepEqual(await sampleMembers({srandmember:async()=>[]},'missing',2),[]);
});
test('rejects unbounded counts and inconsistent replies',async()=>{
 for(const count of [0,-2,101,1.5])await assert.rejects(sampleMembers({},'demo',count),RangeError);
 for(const members of [null,['a','a'],['a','b','c'],[1]])await assert.rejects(sampleMembers({srandmember:async()=>members},'demo',2));
});
