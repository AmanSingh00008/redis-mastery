import test from 'node:test';
import assert from 'node:assert/strict';
import { scanSetPage } from './index.js';
test("Incremental set member traversal",async()=>{const calls=[];const r={sscan:async(...args)=>(calls.push(args),['8',[]])}; assert.deepEqual(await scanSetPage(r,'demo:s'),{cursor:'8',members:[],done:false});assert.deepEqual(calls,[['demo:s','0','COUNT',50]]);await assert.rejects(scanSetPage(r,'demo:s','x'));assert.deepEqual(await scanSetPage({sscan:async()=>['0',['a']]},'demo:s','8'),{cursor:'0',members:['a'],done:true});});
