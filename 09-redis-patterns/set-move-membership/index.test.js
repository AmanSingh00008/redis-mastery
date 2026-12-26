import test from 'node:test';
import assert from 'node:assert/strict';
import { transferMember } from './index.js';

test('moves existing members including empty strings and leaves missing members unchanged', async () => {
  const source = new Set(['id-1','']);
  const target = new Set(['id-1']);
  const calls = [];
  const redis = { smove: async (from,to,id) => {
    calls.push([from,to,id]);
    if (!source.delete(id)) return 0;
    target.add(id);
    return 1;
  }};
  assert.equal(await transferMember(redis,'pending','complete','id-1'), true);
  assert.equal(await transferMember(redis,'pending','complete',''), true);
  assert.equal(await transferMember(redis,'pending','complete','absent'), false);
  assert.deepEqual([...target], ['id-1','']);
  assert.equal(source.size,0);
  assert.deepEqual(calls,[['pending','complete','id-1'],['pending','complete',''],['pending','complete','absent']]);
});
test('rejects malformed keys or reply and propagates errors', async () => {
  await assert.rejects(transferMember({}, 'x','x','m'), TypeError);
  await assert.rejects(transferMember({}, '','y','m'), TypeError);
  await assert.rejects(transferMember({}, 'x','y',null), TypeError);
  await assert.rejects(transferMember({smove: async()=>2},'x','y','m'), /SMOVE/);
  await assert.rejects(transferMember({smove: async()=>{throw Error('WRONGTYPE')}},'x','y','m'), /WRONGTYPE/);
});
