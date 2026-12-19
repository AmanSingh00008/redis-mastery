import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../src/index.js';

async function run(t, client) {
  const server = createApp(client).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return (path, method = 'GET', body) => fetch(`http://127.0.0.1:${server.address().port}` + path, {
    method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
}
test('validates, stores, checks and clears a banner', async t => {
  let saved = null;
  const api = await run(t, {
    set: async (key, value) => { assert.equal(key, 'app:banner'); saved = value; },
    get: async () => saved, exists: async () => Number(saved !== null), del: async () => { saved = null; },
  });
  assert.equal((await api('/banner', 'POST', { message: '   ' })).status, 400);
  assert.equal((await api('/banner', 'POST', { message: '  Maintenance at 5 PM  ' })).status, 200);
  assert.deepEqual(await (await api('/banner')).json(), { message: 'Maintenance at 5 PM' });
  assert.deepEqual(await (await api('/banner/exists')).json(), { exists: true });
  assert.equal((await api('/banner', 'DELETE')).status, 200);
  assert.deepEqual(await (await api('/banner/exists')).json(), { exists: false });
});

test('sets optional expiry in the same Redis operation and rejects ambiguous TTLs', async t => {
  const calls = [];
  const api = await run(t, { set: async (...args) => calls.push(args) });
  assert.equal((await api('/banner', 'POST', { message: 'Demo', ttlSeconds: '60' })).status, 400);
  assert.equal((await api('/banner', 'POST', { message: 'Demo', ttlSeconds: 0 })).status, 400);
  assert.equal((await api('/banner', 'POST', { message: 'Demo', ttlSeconds: 60 })).status, 200);
  assert.deepEqual(calls, [['app:banner', 'Demo', 'EX', 60]]);
});

test('returns a predictable failure when Redis is unavailable', async t => {
  const api = await run(t, { get: async () => { throw Error('internal'); } });
  const response = await api('/banner');
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'Banner store unavailable' });
});
