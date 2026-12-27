import test from 'node:test';
import assert from 'node:assert/strict';
import { recordHighScore } from './index.js';
test('uses one atomic operation; CH counts additions and improvements', async () => {
  let best;
  const redis = {zadd: async (...args) => {
    assert.deepEqual(args.slice(0,3), ['demo:score','GT','CH']);
    assert.equal(args[4], 'player');
    if (best === undefined || args[3] > best) {best=args[3]; return 1;}
    return 0;
  }};
  assert.equal(await recordHighScore(redis,'demo:score','player',-1), true);
  assert.equal(await recordHighScore(redis,'demo:score','player',2), true);
  assert.equal(await recordHighScore(redis,'demo:score','player',2), false);
  assert.equal(await recordHighScore(redis,'demo:score','player',1), false);
  assert.equal(best,2);
});
test('rejects invalid values before sending any command', async () => {
  for (const bad of [NaN,Infinity,'2',null]) await assert.rejects(recordHighScore({},'k','p',bad), TypeError);
  await assert.rejects(recordHighScore({},'k',' ',2), TypeError);
});
test('propagates errors and rejects malformed reply', async () => {
  await assert.rejects(recordHighScore({zadd:async()=>2},'k','p',1), /Unexpected/);
  await assert.rejects(recordHighScore({zadd:async()=>{throw Error('offline');}},'k','p',1), /offline/);
});
