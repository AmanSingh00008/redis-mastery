import test from 'node:test';
import assert from 'node:assert/strict';
import { copyCacheSnapshot } from './index.js';

test('uses a single COPY command without REPLACE or any check-then-copy race', async () => {
  const calls=[];
  const redis={copy:async (...args)=>{calls.push(args);return 1;}};
  assert.equal(await copyCacheSnapshot(redis,'demo:{inventory}:v1','demo:{inventory}:snapshot'),true);
  assert.deepEqual(calls,[['demo:{inventory}:v1','demo:{inventory}:snapshot']]);
});
test('reports false for missing source or already-existing destination, not success', async () => {
  const redis={copy:async()=>0};
  assert.equal(await copyCacheSnapshot(redis,'missing','target'),false);
  assert.equal(await copyCacheSnapshot(redis,'source','existing'),false);
});
test('rejects invalid inputs before issuing a command', async () => {
  let calls=0;
  const redis={copy:async()=>{calls++;return 1;}};
  for (const pair of [['','to'],['from',' '],[null,'to'],['from',5]]) {
    await assert.rejects(copyCacheSnapshot(redis,...pair),TypeError);
  }
  await assert.rejects(copyCacheSnapshot(redis,'same','same'),RangeError);
  assert.equal(calls,0);
});
test('rejects malformed replies and propagates ambiguous write failures without retries',async()=>{
  for (const result of [null,2,'1',true]) {
    await assert.rejects(copyCacheSnapshot({copy:async()=>result},'from','to'),TypeError);
  }
  let calls=0;
  await assert.rejects(copyCacheSnapshot({copy:async()=>{calls++;throw Error('connection lost');}},'from','to'),/connection lost/);
  assert.equal(calls,1);
});
