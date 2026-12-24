import test from 'node:test';
import assert from 'node:assert/strict';
import { listPosition } from './index.js';
test('listPosition command and result',async()=>{const calls=[]; const redis={lpos:async(...args)=>(calls.push(args),0)}; assert.equal(await listPosition(redis,'demo:list','queued'),0); assert.deepEqual(calls,[['demo:list','queued']]);});
test('listPosition rejects malformed reply',async()=>{await assert.rejects(listPosition({lpos:async()=>-1},'demo:list','queued'));});
test('missing item returns null',async()=>{assert.equal(await listPosition({lpos:async()=>null},'demo:list','queued'),null);});
