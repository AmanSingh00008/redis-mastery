import test from 'node:test';
import assert from 'node:assert/strict';
import { readKeysInPipeline } from './index.js';
test('pipeline-read command contract and edge cases',async()=>{
const queued=[];const pipeline={get:k=>queued.push(k),exec:async()=>[[null,'A'],[new Error('WRONGTYPE'),null],[null,null]]};const r={pipeline:()=>pipeline}; assert.deepEqual(await readKeysInPipeline(r,['a','b','c']),[{key:'a',ok:true,value:'A'},{key:'b',ok:false,value:null},{key:'c',ok:true,value:null}]);assert.deepEqual(queued,['a','b','c']);await assert.rejects(readKeysInPipeline(r,[]),RangeError);await assert.rejects(readKeysInPipeline({pipeline:()=>({get(){},exec:async()=>[]})},['a']));
});
