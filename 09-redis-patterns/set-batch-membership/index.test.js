import test from 'node:test';
import assert from 'node:assert/strict';
import { checkMemberships } from './index.js';

test('one call retains order and duplicate candidates', async () => {
  const calls = [];
  const redis = { smismember: async (...args) => (calls.push(args), [1,0,1]) };
  assert.deepEqual(await checkMemberships(redis,'demo:tags',['a','b','a']),[
    {member:'a',present:true},{member:'b',present:false},{member:'a',present:true}]);
  assert.deepEqual(calls,[['demo:tags','a','b','a']]);
});
test('empty candidate list avoids Redis and invalid input rejects', async () => {
  assert.deepEqual(await checkMemberships({},'demo',[]),[]);
  await assert.rejects(checkMemberships({},'demo',Array(101).fill('a')), TypeError);
  await assert.rejects(checkMemberships({},'demo',[false]), TypeError);
});
test('rejects malformed flag count and data', async () => {
  for(const flags of [[],[2],['1'],null]) await assert.rejects(checkMemberships({smismember:async()=>flags},'demo',['a']));
});
