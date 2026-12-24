import test from 'node:test';
import assert from 'node:assert/strict';
import { scorePage } from './index.js';
test("Bounded score-range query",async()=>{const args=[]; assert.deepEqual(await scorePage({zrangebyscore:async(...v)=>(args.push(v),['alice','2','bob','3'])},'demo:z',1,4,0,2),[{member:'alice',score:2},{member:'bob',score:3}]); assert.deepEqual(args,[['demo:z',1,4,'WITHSCORES','LIMIT',0,2]]); await assert.rejects(scorePage({},'demo:z',4,1)); await assert.rejects(scorePage({zrangebyscore:async()=>['a','NaN']},'demo:z',1,2));});
