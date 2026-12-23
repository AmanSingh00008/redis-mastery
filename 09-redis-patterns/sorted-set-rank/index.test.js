import test from 'node:test';
import assert from 'node:assert/strict';
import { getDescendingRank } from './index.js';
test('sorted-set-rank command contract and edge cases',async()=>{
const seen=[];const r={zrevrank:async(...args)=>(seen.push(args),0)};assert.equal(await getDescendingRank(r,'scores','sam'),1);assert.deepEqual(seen,[['scores','sam']]);assert.equal(await getDescendingRank({zrevrank:async()=>null},'scores','ghost'),null);await assert.rejects(getDescendingRank(r,'scores',''),TypeError);
});
