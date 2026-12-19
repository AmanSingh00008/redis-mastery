import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../index.js';

async function listen(t, redis, mongo) {
  const server = createApp(redis, mongo).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return path => fetch(`http://127.0.0.1:${server.address().port}` + path);
}

test('local Redis and MongoDB probes report only safe connection summaries', async t => {
  const connection = { readyState: 0 };
  const get = await listen(t, { ping: async () => 'PONG' }, {
    connection,
    connect: async () => { connection.readyState = 1; connection.db = { databaseName: 'example' }; },
  });
  assert.deepEqual(await (await get('/Redis')).json(), { message: 'Redis reachable', redis: 'PONG' });
  assert.deepEqual(await (await get('/mongo')).json(), { message: 'Connected', DATABASE: 'example' });
});
test('an unavailable service gets its own JSON error', async t => {
  const get = await listen(t, { ping: async () => { throw Error('internal Redis detail'); } }, {
    connection: { readyState: 0 }, connect: async () => { throw Error('internal Mongo detail'); },
  });
  for (const [path, service] of [['/redis', 'Redis'], ['/mongo', 'MongoDB']]) {
    const response = await get(path);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: service + ' unavailable' });
  }
});

test('concurrent probes wait on the same connection attempt', async t => {
  let calls = 0;
  const connection = { readyState: 0 };
  const get = await listen(t, {}, {
    connection, connect: async () => {
      calls++;
      connection.readyState = 2;
      await new Promise(resolve => setTimeout(resolve, 45));
      connection.readyState = 1;
      connection.db = { databaseName: 'test' };
    },
  });
  const results = await Promise.all([get('/mongo'), get('/mongo')]);
  assert.deepEqual(results.map(result => result.status), [200, 200]);
  assert.equal(calls, 1);
});
