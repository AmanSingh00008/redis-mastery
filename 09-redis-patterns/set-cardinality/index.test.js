import test from 'node:test';
import assert from 'node:assert/strict';
import { setCardinality } from './index.js';
test('setCardinality command and result',async()=>{const calls=[]; const redis={scard:async(...args)=>(calls.push(args),3)}; assert.equal(await setCardinality(redis,'demo:set'),3); assert.deepEqual(calls,[['demo:set']]);});
test('setCardinality rejects malformed reply',async()=>{await assert.rejects(setCardinality({scard:async()=>-1},'demo:set'));});
