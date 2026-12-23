import test from 'node:test';
import assert from 'node:assert/strict';
import { addTag, hasTag } from './index.js';
test('duplicate insertion is reported accurately', async () => {
  const tags=new Set();
  const redis={sadd:async(key,tag)=>{assert.equal(key,'demo:tags');const old=tags.has(tag); tags.add(tag);return old ? 0 : 1;}, sismember:async(key,tag)=>Number(tags.has(tag))};
  assert.deepEqual(await addTag(redis,'demo:tags',' blue '),{added:true});
  assert.deepEqual(await addTag(redis,'demo:tags','blue'),{added:false});
  assert.equal(await hasTag(redis,'demo:tags','blue'),true);
  assert.equal(await hasTag(redis,'demo:tags','red'),false);
});
test('rejects invalid tags before contacting the set',async()=> {
  await assert.rejects(addTag({},'demo',' '),TypeError);
  await assert.rejects(hasTag({},'demo',123),TypeError);
});
