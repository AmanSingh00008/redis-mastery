import test from 'node:test';
import assert from 'node:assert/strict';
import { cacheKey } from './index.js';
test('separates namespaces and delimiter-containing segments', () => {
  assert.notEqual(cacheKey('demo', 'a:b', 'c'), cacheKey('demo', 'a', 'b:c'));
  assert.notEqual(cacheKey('demo', '%3A'), cacheKey('demo', ':'));
  assert.equal(cacheKey('profile', '42'), 'profile:42');
});
test('rejects malformed segments', () => {
  for (const value of ['', 42, 'x'.repeat(201)]) assert.throws(() => cacheKey('demo', value), TypeError);
});
