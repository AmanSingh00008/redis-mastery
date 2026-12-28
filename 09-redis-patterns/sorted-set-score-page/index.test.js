import test from 'node:test';
import assert from 'node:assert/strict';
import { scorePage } from './index.js';
test("Bounded score-range query",async()=>{const args=[]; assert.deepEqual(await scorePage({zrangebyscore:async(...v)=>(args.push(v),['alice','2','bob','3'])},'demo:z',1,4,0,2),[{member:'alice',score:2},{member:'bob',score:3}]); assert.deepEqual(args,[['demo:z',1,4,'WITHSCORES','LIMIT',0,2]]); await assert.rejects(scorePage({},'demo:z',4,1)); await assert.rejects(scorePage({zrangebyscore:async()=>['a','NaN']},'demo:z',1,2));});

test('accepts inclusive endpoints, empty members, tied scores and decimal exponents',async()=>{
  assert.deepEqual(await scorePage({zrangebyscore:async()=>['','-1.25','x','0','y','1e1','z','10']},'demo:z',-1.25,10,0,4),[
    {member:'',score:-1.25},{member:'x',score:0},{member:'y',score:10},{member:'z',score:10}
  ]);
});
test('does not convert malformed replies into plausible score rows',async()=>{
  for(const rows of [[null,'0'],['x',''],['x',null],['x','0x1'],['x','1\n'],['x','11'],['x','3','y','2'],['x','1','y','2','z','3']]){
    await assert.rejects(scorePage({zrangebyscore:async()=>rows},'demo:z',0,10,0,2),/Invalid score/);
  }
  await assert.rejects(scorePage({zrangebyscore:async()=>assert.fail('unexpected command')},'',0,1),TypeError);
});
