import test from 'node:test';
import assert from 'node:assert/strict';
import { markActivityDay, countActivityDays } from './index.js';

test('records distinct days and counts only the configured monthly bit offsets', async () => {
  const bits = new Set([31]); // An unrelated padding bit outside every month.
  const calls = [];
  const redis = {
    setbit: async (key, offset, value) => {
      calls.push(['setbit',key,offset,value]);
      const previous = bits.has(offset) ? 1 : 0;
      bits.add(offset);
      return previous;
    },
    bitcount: async (key, start, end, unit) => {
      calls.push(['bitcount',key,start,end,unit]);
      assert.equal(unit,'BIT');
      return [...bits].filter(offset => offset >= start && offset <= end).length;
    },
  };
  const key = 'demo:activity:2026-12';
  assert.equal(await markActivityDay(redis,key,1,31),true);
  assert.equal(await markActivityDay(redis,key,31,31),true);
  assert.equal(await markActivityDay(redis,key,31,31),false);
  assert.equal(await countActivityDays(redis,key,31),2);
  assert.deepEqual(calls, [['setbit',key,0,1],['setbit',key,30,1],['setbit',key,30,1],['bitcount',key,0,30,'BIT']]);
});
test('empty month is zero and February uses only valid offsets', async () => {
  const redis = {bitcount:async (...args) => {
    assert.deepEqual(args,['demo:feb',0,27,'BIT']);
    return 0;
  }};
  assert.equal(await countActivityDays(redis,'demo:feb',28),0);
});
test('prevents offsets outside the bounded calendar month', async () => {
  const redis = {setbit:async()=>assert.fail('unexpected command'), bitcount:async()=>assert.fail('unexpected command')};
  for (const day of [0,29,1.5,1e6]) await assert.rejects(markActivityDay(redis,'demo:feb',day,28),RangeError);
  await assert.rejects(countActivityDays(redis,'demo:feb',32),TypeError);
  await assert.rejects(markActivityDay(redis,' ',1,31),TypeError);
});
test('rejects invalid replies and propagates client failures', async () => {
  await assert.rejects(markActivityDay({setbit:async()=>2},'demo:feb',1,28),/SETBIT/);
  await assert.rejects(countActivityDays({bitcount:async()=>32},'demo:feb',28),/BITCOUNT/);
  await assert.rejects(countActivityDays({bitcount:async()=>{throw Error('offline')}},'demo:feb',28),/offline/);
});
