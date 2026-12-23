import test from 'node:test';
import assert from 'node:assert/strict';
import { incrementCounter, readCounter } from './index.js';
test('increments with one Redis command (no read-then-write race)', async () => {
  const redis={hincrby:async(...args)=>{assert.deepEqual(args,['demo:counts','visits',3]);return 3;}};
  assert.equal(await incrementCounter(redis,'demo:counts','visits',3),3);
});
test('validates before mutation and treats missing as zero', async () => {
  await assert.rejects(incrementCounter({},'key','visits',1.1),RangeError);
  assert.equal(await readCounter({hget:async()=>null},'key','v'),0);
  assert.equal(await readCounter({hget:async()=>'42'},'key','v'),42);
  await assert.rejects(readCounter({hget:async()=>'1e5'},'key','v'),TypeError);
});
