import test from 'node:test';
import assert from 'node:assert/strict';
import { hashFieldCount } from './index.js';
test('hashFieldCount command and result',async()=>{const calls=[]; const redis={hlen:async(...args)=>(calls.push(args),4)}; assert.equal(await hashFieldCount(redis,'demo:hash'),4); assert.deepEqual(calls,[['demo:hash']]);});
test('hashFieldCount rejects malformed reply',async()=>{await assert.rejects(hashFieldCount({hlen:async()=>-1},'demo:hash'));});
