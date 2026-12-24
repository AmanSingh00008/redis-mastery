import test from 'node:test';
import assert from 'node:assert/strict';
import { scanHashPage } from './index.js';
test("Incremental hash field traversal",async()=>{const calls=[]; const r={hscan:async(...args)=>(calls.push(args),['5',['a','1','b','2']])}; assert.deepEqual(await scanHashPage(r,'demo:h','0',20),{cursor:'5',entries:[['a','1'],['b','2']],done:false}); assert.deepEqual(calls,[['demo:h','0','COUNT',20]]); await assert.rejects(scanHashPage(r,'demo:h','bad')); await assert.rejects(scanHashPage({hscan:async()=>['0',['a']]},'demo:h'));});
