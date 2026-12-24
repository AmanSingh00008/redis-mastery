import test from 'node:test';
import assert from 'node:assert/strict';
import { memberScore } from './index.js';
test('memberScore command and result',async()=>{const calls=[]; const redis={zscore:async(...args)=>(calls.push(args),'0.125')}; assert.equal(await memberScore(redis,'demo:scores','alice'),'0.125'); assert.deepEqual(calls,[['demo:scores','alice']]);});
test('memberScore rejects malformed reply',async()=>{await assert.rejects(memberScore({zscore:async()=>'garbage'},'demo:scores','alice'));});
test('missing item returns null',async()=>{assert.equal(await memberScore({zscore:async()=>null},'demo:scores','alice'),null);});
