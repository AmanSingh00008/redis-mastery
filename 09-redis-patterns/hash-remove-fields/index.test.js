import test from 'node:test';
import assert from 'node:assert/strict';
import { removeFields } from './index.js';

test('removes selected fields and retains unrelated values, including empty values', async () => {
  const record = new Map([['name','Ada'], ['obsolete',''], ['temporary','yes']]);
  const calls = [];
  const redis = { hdel: async (key, ...fields) => {
    calls.push([key,...fields]);
    return fields.reduce((count, field) => count + Number(record.delete(field)), 0);
  }};
  assert.equal(await removeFields(redis,'profile',['obsolete','temporary','obsolete','missing']),2);
  assert.deepEqual([...record], [['name','Ada']]);
  assert.deepEqual(calls,[['profile','obsolete','temporary','missing']]);
  assert.equal(await removeFields(redis,'profile',['temporary']),0);
});
test('rejects invalid arrays, keys and reply bounds', async () => {
  for (const fields of [[], [''], [1], Array(101).fill('x')]) {
    await assert.rejects(removeFields({}, 'profile', fields), TypeError);
  }
  await assert.rejects(removeFields({}, '', ['field']), TypeError);
  await assert.rejects(removeFields({hdel: async () => 2}, 'profile', ['field']), /HDEL/);
});
test('a Redis error is not reported as no fields removed', async () => {
  await assert.rejects(removeFields({hdel: async () => { throw Error('WRONGTYPE'); }}, 'profile', ['field']), /WRONGTYPE/);
});
