import test from 'node:test';
import assert from 'node:assert/strict';
import { readOptionalStrings } from './index.js';
test('multi-get command contract and edge cases',async()=>{
const seen=[];const r={mget:async(...args)=>(seen.push(args),['x',null,'x'])};assert.deepEqual(await readOptionalStrings(r,['a','missing','a']),[{key:'a',value:'x'},{key:'missing',value:null},{key:'a',value:'x'}]);assert.deepEqual(seen,[['a','missing','a']]);await assert.rejects(readOptionalStrings(r,['']),RangeError);
});
