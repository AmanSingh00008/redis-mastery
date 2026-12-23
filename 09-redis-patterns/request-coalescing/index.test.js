import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoalescer } from './index.js';
test('concurrent calls for one key share a single load', async () => {
  const run = createCoalescer(); let calls = 0;
  const load = async () => ++calls;
  assert.deepEqual(await Promise.all([run('a',load),run('a',load),run('b',load)]),[1,1,2]);
  assert.equal(await run('a',load),3);
});
test('failed work is removed and retry succeeds', async () => {
  const run = createCoalescer();
  await assert.rejects(run('a',() => {throw Error('temporary');}), /temporary/);
  assert.equal(await run('a',()=>7),7);
});
