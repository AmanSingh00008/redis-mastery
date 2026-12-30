import test from 'node:test';
import assert from 'node:assert/strict';
import { pendingStreamPage } from './index.js';

test('preserves pending delivery metadata and uses exclusive continuation', async () => {
  const calls = [];
  const redis = { xpending: async (...args) => {
    calls.push(args);
    return args[2] === '-' ? [['100-0', 'worker-a', 1500, 0]] : [];
  }};
  assert.deepEqual(await pendingStreamPage(redis, 'events', 'workers', 1), {
    messages: [{id: '100-0', consumer: 'worker-a', idleMs: 1500, deliveryCount: 0}], nextCursor: '100-0'
  });
  assert.deepEqual(await pendingStreamPage(redis, 'events', 'workers', 1, '100-0'), {messages: [], nextCursor: null});
  assert.deepEqual(calls, [['events', 'workers', '-', '+', 1], ['events', 'workers', '(100-0', '+', 1]]);
});
test('rejects invalid bounds or cursor before querying', async () => {
  await assert.rejects(pendingStreamPage({}, 'events', 'workers', 101), TypeError);
  await assert.rejects(pendingStreamPage({}, 'events', 'workers', 0), TypeError);
  await assert.rejects(pendingStreamPage({}, 'events', 'workers', 1, '>'), TypeError);
});
test('rejects malformed replies and propagates service failure', async () => {
  await assert.rejects(pendingStreamPage({xpending: async () => [['100-0','worker-a',-1,1]]}, 'events', 'workers'), /XPENDING/);
  await assert.rejects(pendingStreamPage({xpending: async () => { throw Error('NOGROUP'); }}, 'events', 'workers'), /NOGROUP/);
});

test('filters idle deliveries server-side and preserves filters for the next page', async () => {
  const calls = [];
  const redis = { xpending: async (...args) => {
    calls.push(args);
    return args[4] === '-' ? [['10-0', 'worker-a', 60001, 2]] : [];
  }};
  const filters = {minIdleMs: 60000, consumer: 'worker-a'};
  const page = await pendingStreamPage(redis, 'events', 'workers', 1, null, filters);
  assert.deepEqual(page, {messages: [{id:'10-0',consumer:'worker-a',idleMs:60001,deliveryCount:2}],nextCursor:'10-0'});
  assert.deepEqual(await pendingStreamPage(redis, 'events', 'workers', 1, page.nextCursor, filters), {messages:[],nextCursor:null});
  assert.deepEqual(calls, [
    ['events','workers','IDLE',60000,'-','+',1,'worker-a'],
    ['events','workers','IDLE',60000,'(10-0','+',1,'worker-a'],
  ]);
});
test('accepts independent filters, including zero idle threshold, and rejects invalid options', async () => {
  const calls=[];
  const redis={xpending:async (...args)=>{calls.push(args);return []}};
  await pendingStreamPage(redis,'events','workers',2,null,{minIdleMs:0});
  await pendingStreamPage(redis,'events','workers',2,null,{consumer:'worker-b'});
  assert.deepEqual(calls,[['events','workers','IDLE',0,'-','+',2],['events','workers','-','+',2,'worker-b']]);
  for (const filters of [null, [], {minIdleMs:-1},{minIdleMs:0.5},{minIdleMs:Infinity},{consumer:''},{consumer:42},{idleMilliseconds:5}]) {
    await assert.rejects(pendingStreamPage(redis,'events','workers',2,null,filters), TypeError);
  }
  assert.equal(calls.length,2);
});
test('rejects reply rows that contradict requested server filters', async () => {
  await assert.rejects(pendingStreamPage({xpending:async()=>[['10-0','worker-b',70000,2]]},'events','workers',5,null,{consumer:'worker-a'}), /XPENDING/);
  await assert.rejects(pendingStreamPage({xpending:async()=>[['10-0','worker-a',20,2]]},'events','workers',5,null,{minIdleMs:1000}), /XPENDING/);
});

test('orders ID parts numerically beyond Number precision and continues from an exact ID', async () => {
  const calls=[];
  const redis={xpending:async (...args)=>{
    calls.push(args);
    return [['9007199254740993-9','worker',10,1],['9007199254740993-10','worker',11,1],
      ['18446744073709551615-18446744073709551615','worker',12,1]];
  }};
  const page=await pendingStreamPage(redis,'events','workers',3,'9007199254740992-18446744073709551615');
  assert.equal(page.nextCursor,'18446744073709551615-18446744073709551615');
  assert.deepEqual(calls,[['events','workers','(9007199254740992-18446744073709551615','+',3]]);
  // Redis range arguments stay strings: no rounding of 64-bit ID components.
  assert.deepEqual(page.messages.map(x=>x.id),['9007199254740993-9','9007199254740993-10',
    '18446744073709551615-18446744073709551615']);
});
test('rejects out-of-range cursor parts before querying',async()=>{
  let called=false;
  const redis={xpending:async()=>{called=true;return []}};
  for(const cursor of ['18446744073709551616-0','1-18446744073709551616','123456789012345678901-1','1-2\n']){
    await assert.rejects(pendingStreamPage(redis,'events','workers',2,cursor),TypeError);
  }
  assert.equal(called,false);
});
test('rejects malformed, repeated or reversed IDs to prevent non-advancing pages',async()=>{
  const row=id=>[id,'worker',100,1];
  for(const ids of [['2-0','2-0'],['2-1','2-0'],['1-9'],['1-10'],['18446744073709551616-0'],
    ['2-0','2-00']]){
    const redis={xpending:async()=>ids.map(row)};
    await assert.rejects(pendingStreamPage(redis,'events','workers',2,'1-10'),/XPENDING/);
  }
});
