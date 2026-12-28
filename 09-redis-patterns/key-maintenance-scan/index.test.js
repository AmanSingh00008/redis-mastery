import test from 'node:test';
import assert from 'node:assert/strict';
import { scanBatch } from './index.js';
test('key-maintenance-scan command contract and edge cases',async()=>{
const seen=[];const r={scan:async(...a)=>(seen.push(a),['15',[]])};assert.deepEqual(await scanBatch(r,'0','demo:*',50),{cursor:'15',keys:[],done:false});assert.deepEqual(seen,[['0','MATCH','demo:*','COUNT',50]]);assert.equal((await scanBatch({scan:async()=>['0',['demo:a']]})).done,true);await assert.rejects(scanBatch(r,'-1'),TypeError);
});

test('preserves an unsigned 64-bit cursor exactly and permits duplicate or empty keys',async()=>{
  const cursor='18446744073709551615';
  const redis={scan:async(...args)=>{
    assert.equal(args[0],cursor);
    return ['0',['','demo:a','demo:a']];
  }};
  assert.deepEqual(await scanBatch(redis,cursor),{cursor:'0',keys:['','demo:a','demo:a'],done:true});
});
test('rejects invalid cursor inputs and malformed Redis replies',async()=>{
  const redis={scan:async()=>assert.fail('command should not run')};
  for(const cursor of ['0\n','00','1.5','18446744073709551616',12]) {
    await assert.rejects(scanBatch(redis,cursor),TypeError);
  }
  for(const reply of [['0\n',[]],['18446744073709551616',[]],['0',['key',null]],['0','key']]){
    await assert.rejects(scanBatch({scan:async()=>reply}),/SCAN response/);
  }
});
