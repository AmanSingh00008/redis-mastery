import test from 'node:test';
import assert from 'node:assert/strict';
import { getExpiry } from './index.js';
test('distinguishes missing, persistent, and soon-to-expire entries', async () => {
  const cases = [[-2,'missing',null],[-1,'persistent',null],[0,'expiring',0],[10,'expiring',10]];
  for (const [ttl,state,secondsRemaining] of cases) {
    assert.deepEqual(await getExpiry({ttl: async key => {assert.equal(key,'demo:a'); return ttl}}, 'demo:a'), {state,secondsRemaining});
  }
});
test('unexpected reply and connection errors are not interpreted as missing', async () => {
  await assert.rejects(getExpiry({ttl:async()=>-3},'key'),TypeError);
  await assert.rejects(getExpiry({ttl:async()=>{throw Error('offline')}},'key'),/offline/);
});
