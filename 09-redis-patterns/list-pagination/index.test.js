import test from 'node:test';
import assert from 'node:assert/strict';
import { readListPage } from './index.js';
test('list-pagination command contract and edge cases',async()=>{
const seen=[]; const r={lrange:async (...args)=>(seen.push(args),['a','b'])}; assert.deepEqual(await readListPage(r,'jobs',4,2),{items:['a','b'],nextOffset:6}); assert.deepEqual(seen,[['jobs',4,5]]); assert.equal((await readListPage({lrange:async()=>[]},'jobs')).nextOffset,null); await assert.rejects(readListPage(r,'jobs',Number.MAX_SAFE_INTEGER,2),RangeError);
});
