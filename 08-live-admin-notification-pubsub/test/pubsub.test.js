import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../src/api.js';

async function start(t, redis) {
  const server = createApp(redis).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return body => fetch(`http://127.0.0.1:${server.address().port}/publish/notification`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
}
const demo = { userId: ' demo ', type: 'order', message: ' New order ' };
test('publishes normalized data on the shared channel and returns the subscriber count', async t => {
  const submit = await start(t, { publish: async (channel, raw) => {
    const { timestamp, ...data } = JSON.parse(raw);
    assert.equal(channel, 'notifications');
    assert.ok(Number.isFinite(Date.parse(timestamp)));
    assert.deepEqual(data, { userId: 'demo', type: 'order', message: 'New order', priority: 'normal' });
    return 0;
  } });
  const response = await submit(demo);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true, subscribers: 0 });
});
test('rejects invalid messages and signals Redis failure for valid messages', async t => {
  const submit = await start(t, { publish: async () => { throw Error('internal'); } });
  assert.equal((await submit({ ...demo, priority: 'unsupported' })).status, 400);
  assert.equal((await submit({ ...demo, message: '' })).status, 400);
  const response = await submit(demo);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'Notification publisher unavailable' });
});

import { EventEmitter } from 'node:events';
import { startSubscriber } from '../src/subscriber.js';

test('subscriber consumes valid messages only and detaches on shutdown', async () => {
  const redis = new EventEmitter();
  redis.subscribe = async name => assert.equal(name, 'notifications');
  redis.unsubscribe = redis.subscribe;
  const received = [];
  const stop = await startSubscriber(redis, value => received.push(value));
  const raw = JSON.stringify({ userId: 'demo', type: 'order', message: 'Ready', timestamp: '2026-01-01T00:00:00.000Z' });
  redis.emit('message', 'other', raw);
  redis.emit('message', 'notifications', 'not JSON');
  redis.emit('message', 'notifications', '{"userId":"demo"}');
  redis.emit('message', 'notifications', raw);
  assert.equal(received.length, 1);
  assert.equal(received[0].message, 'Ready');
  await stop();
  redis.emit('message', 'notifications', raw);
  assert.equal(received.length, 1);
});
