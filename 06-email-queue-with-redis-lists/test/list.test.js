import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../src/index.js';

async function listen(t, redis) {
  const server = createApp(redis).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  return (path, method, value) => fetch(base + path, {
    method,
    ...(value === undefined ? {} : { body: JSON.stringify(value), headers: { 'content-type': 'application/json' } }),
  });
}

test('uses one Redis list in FIFO order without sending email', async t => {
  const jobs = [];
  const api = await listen(t, {
    lpush: async (key, job) => { assert.equal(key, 'queue:emails'); jobs.unshift(job); },
    rpop: async key => { assert.equal(key, 'queue:emails'); return jobs.pop() ?? null; },
  });
  for (const name of ['first', 'second']) {
    const response = await api('/send-email', 'POST', { to: name + '@example.test' });
    assert.equal(response.status, 202);
  }
  const blocked = await api('/emails/process-one', 'GET');
  assert.equal(blocked.status, 405);
  assert.equal(blocked.headers.get('allow'), 'POST');
  for (const name of ['first', 'second']) {
    const data = await (await api('/emails/process-one', 'POST')).json();
    assert.equal(data.email.to, name + '@example.test');
    assert.equal(data.simulated, true);
  }
  assert.equal((await api('/emails/process-one', 'POST')).status, 404);
  assert.equal((await api('/send-email', 'POST', { to: 'wrong' })).status, 400);
});

test('counts pending items without dequeuing anything', async t => {
  const api = await listen(t, { llen: async key => {
    assert.equal(key, 'queue:emails');
    return 3;
  } });
  const response = await api('/emails/status', 'GET');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { pending: 3 });
});
