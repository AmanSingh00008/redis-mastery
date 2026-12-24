import test from 'node:test';
import assert from 'node:assert/strict';
import { readListEdges } from './index.js';
test("Bounded list edge inspection",async()=>{const calls=[];const r={lrange:async(...args)=>(calls.push(args),args[1]===0?['a','b']:['y','z'])};assert.deepEqual(await readListEdges(r,'demo:list',2),{first:['a','b'],last:['y','z']});assert.deepEqual(calls,[['demo:list',0,1],['demo:list',-2,-1]]);await assert.rejects(readListEdges(r,'demo:list',51));});
