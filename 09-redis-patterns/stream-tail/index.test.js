import test from 'node:test';
import assert from 'node:assert/strict';
import { streamTail } from './index.js';
test("Bounded reverse stream inspection",async()=>{const calls=[];const r={xrevrange:async(...args)=>(calls.push(args),[['4-0',['type','demo','type','repeat']]])};assert.deepEqual(await streamTail(r,'demo:stream',2),[{id:'4-0',pairs:[['type','demo'],['type','repeat']]}]); assert.deepEqual(calls,[['demo:stream','+','-','COUNT',2]]);await assert.rejects(streamTail(r,'demo:stream',0));await assert.rejects(streamTail({xrevrange:async()=>[['x',['a']]]},'demo:stream'));});
