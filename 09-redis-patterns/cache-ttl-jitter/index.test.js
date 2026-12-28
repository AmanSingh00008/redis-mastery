import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseCacheTtl, getJitteredCachedJson } from './index.js';

test('integer expiry covers the lower and upper bounds and midpoint', () => {
  assert.equal(chooseCacheTtl(60, 5, () => 0), 55);
  assert.equal(chooseCacheTtl(60, 5, () => 0.5), 60);
  assert.equal(chooseCacheTtl(60, 5, () => 0.999999), 65);
  assert.equal(chooseCacheTtl(1, 0, () => { throw Error('unexpected'); }), 1);
  assert.equal(chooseCacheTtl(3600, 0), 3600);
});
test('rejects fractional values, invalid windows and samples', () => {
  for (const [base, spread] of [[0,0],[1,1],[3599,2],[60,-1],[60.5,1],[60,1.5],[Infinity,1]]) {
    assert.throws(()=>chooseCacheTtl(base,spread),RangeError);
  }
  for (const sample of [1,-1,NaN,Infinity]) assert.throws(()=>chooseCacheTtl(60,5,()=>sample),RangeError);
});
test('uses selected TTL on a miss; hits do not refresh expiry or call loader', async () => {
  const calls = [];
  const redis = { get: async key => key === 'demo:cached' ? 'false' : null,
    set: async (...args) => calls.push(args) };
  assert.deepEqual(await getJitteredCachedJson(redis,'demo:miss',async()=>({id:1}),60,5,()=>0),{value:{id:1},source:'origin'});
  assert.deepEqual(await getJitteredCachedJson(redis,'demo:other',async()=>({id:2}),60,5,()=>0.99),{value:{id:2},source:'origin'});
  assert.deepEqual(await getJitteredCachedJson(redis,'demo:cached',()=>{throw Error('unexpected')},60,5,()=>0.5),{value:false,source:'cache'});
  assert.deepEqual(calls,[['demo:miss','{"id":1}','EX',55],['demo:other','{"id":2}','EX',65]]);
});
test('keeps origin result usable after cache outage; origin failure still propagates', async () => {
  const redis={get:async()=>{throw Error('redis offline')},set:async()=>{throw Error('redis offline')}};
  assert.deepEqual(await getJitteredCachedJson(redis,'demo:k',async()=>0),{value:0,source:'origin'});
  await assert.rejects(getJitteredCachedJson(redis,'demo:k',async()=>{throw Error('origin down')}),/origin down/);
});
