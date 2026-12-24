import test from 'node:test';
import assert from 'node:assert/strict';
import { stringByteLength } from './index.js';
test('stringByteLength command and result',async()=>{const calls=[]; const redis={strlen:async(...args)=>(calls.push(args),8)}; assert.equal(await stringByteLength(redis,'demo:text'),8); assert.deepEqual(calls,[['demo:text']]);});
test('stringByteLength rejects malformed reply',async()=>{await assert.rejects(stringByteLength({strlen:async()=>-1},'demo:text'));});
