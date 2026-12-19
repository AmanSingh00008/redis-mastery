import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../src/index.js';

async function listen(t, redis) {
  const server = createApp(redis).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}

function post(base, path, value) {
  return fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(value) });
}

test('JSON profiles round trip by user, preserve data types, and isolate missing users', async t => {
  const map = new Map();
  const base = await listen(t, { set: async (k, v) => map.set(k, v), get: async k => map.get(k) ?? null });
  const profile = { name: 'Demo', active: true, tags: ['lab'] };
  assert.equal((await post(base, '/user/a', profile)).status, 200);
  assert.deepEqual(await (await fetch(base + '/user/a')).json(), { user: profile });
  assert.deepEqual(await (await fetch(base + '/user/b')).json(), { user: null });
  assert.equal((await post(base, '/user/a', [])).status, 400);
});

test('hash profiles merge fields, remain separate from JSON, and reject nonstring values', async t => {
  const hashes = new Map();
  const base = await listen(t, {
    get: async () => null,
    hset: async (key, ...args) => {
      const row = hashes.get(key) ?? {};
      for (let i = 0; i < args.length; i += 2) row[args[i]] = args[i + 1];
      hashes.set(key, row);
    },
    hgetall: async key => hashes.get(key) ?? {},
  });
  assert.equal((await post(base, '/user/a/hash', { name: 'Demo' })).status, 200);
  assert.equal((await post(base, '/user/a/hash', { team: 'Lab' })).status, 200);
  assert.equal((await post(base, '/user/a/hash', { active: true })).status, 400);
  assert.deepEqual(await (await fetch(base + '/user/a/hash')).json(), { user: { name: 'Demo', team: 'Lab' } });
  assert.deepEqual(await (await fetch(base + '/user/a')).json(), { user: null });
});

test('invalidating a profile clears both formats for just that user', async t => {
  const base = await listen(t, { del: async (...keys) => {
    assert.deepEqual(keys, ['user:a:json', 'user:a:hash']);
  } });
  const response = await fetch(base + '/user/a', { method: 'DELETE' });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
});

test('uses JSON errors for malformed requests and unavailable Redis', async t => {
  const base = await listen(t, { get: async () => { throw Error('internal'); } });
  const malformed = await fetch(base + '/user/a', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.equal(malformed.status, 400);
  assert.deepEqual(await malformed.json(), { error: 'Invalid JSON body' });
  const unavailable = await fetch(base + '/user/a');
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { error: 'Profile cache unavailable' });
});
