import test from 'node:test';
import assert from 'node:assert/strict';
import { appendRetainedEvent } from './index.js';
test('appends and trims in one operation while preserving field order and empty values', async () => {
  let sequence = 0;
  const events = [];
  const redis = {xadd: async (...args) => {
    assert.deepEqual(args.slice(0,5), ['demo:events','MAXLEN','=',2,'*']);
    const id = '1000-' + (++sequence);
    events.push({id, fields:args.slice(5)});
    while (events.length > args[3]) events.shift();
    return id;
  }};
  await appendRetainedEvent(redis,'demo:events',[['type','start']],2);
  await appendRetainedEvent(redis,'demo:events',[['type','finish']],2);
  assert.equal(await appendRetainedEvent(redis,'demo:events',[['type','status'],['message','']],2),'1000-3');
  assert.deepEqual(events,[{id:'1000-2',fields:['type','finish']},{id:'1000-3',fields:['type','status','message','']}]);
});
test('rejects invalid or duplicate fields, keys and caps before Redis calls', async () => {
  for (const [key, fields, cap] of [[' ',[['event','ok']],1],['k',[],2],['k',[['','a']],2],['k',[['a',1]],2],['k',[['a','b'],['a','c']],2],['k',[['a','b']],0],['k',[['a','b']],10001]]) {
    await assert.rejects(appendRetainedEvent({},key,fields,cap),TypeError);
  }
});
test('rejects malformed generated IDs and propagates Redis failures', async () => {
  for (const id of [null,'x','1-2\n','0-0','18446744073709551616-0']) {
    await assert.rejects(appendRetainedEvent({xadd:async()=>id},'k',[['event','start']]),/Unexpected/);
  }
  await assert.rejects(appendRetainedEvent({xadd:async()=>{throw Error('offline')}},'k',[['event','start']]),/offline/);
});
