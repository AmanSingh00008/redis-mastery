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
