import test from 'node:test';
import assert from 'node:assert/strict';
import { keyType } from './index.js';
test('keyType command and result',async()=>{const calls=[]; const redis={type:async(...args)=>(calls.push(args),'hash')}; assert.equal(await keyType(redis,'demo:hash'),'hash'); assert.deepEqual(calls,[['demo:hash']]);});
test('keyType rejects malformed reply',async()=>{await assert.rejects(keyType({type:async()=>null},'demo:hash'));});
