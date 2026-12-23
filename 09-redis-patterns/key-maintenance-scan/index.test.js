import test from 'node:test';
import assert from 'node:assert/strict';
import { scanBatch } from './index.js';
test('key-maintenance-scan command contract and edge cases',async()=>{
const seen=[];const r={scan:async(...a)=>(seen.push(a),['15',[]])};assert.deepEqual(await scanBatch(r,'0','demo:*',50),{cursor:'15',keys:[],done:false});assert.deepEqual(seen,[['0','MATCH','demo:*','COUNT',50]]);assert.equal((await scanBatch({scan:async()=>['0',['demo:a']]})).done,true);await assert.rejects(scanBatch(r,'-1'),TypeError);
});
