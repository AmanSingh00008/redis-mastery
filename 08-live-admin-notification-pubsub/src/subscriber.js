import Redis from 'ioredis';
import { channel, notificationData } from './protocol.js';

export function readNotification(receivedChannel, raw) {
  if (receivedChannel !== channel) return null;
  try {
    const parsed = JSON.parse(raw);
    const data = notificationData(parsed);
    if (!data || typeof parsed.timestamp !== 'string' || !Number.isFinite(Date.parse(parsed.timestamp))) return null;
    return { ...data, timestamp: parsed.timestamp };
  } catch {
    return null;
  }
}

export async function startSubscriber(redis, handle) {
  const onMessage = (incoming, raw) => {
    const notification = readNotification(incoming, raw);
    if (notification) handle(notification);
  };
  redis.on('message', onMessage);
  try {
    await redis.subscribe(channel);
  } catch (error) {
    redis.off('message', onMessage);
    throw error;
  }
  return async () => {
    redis.off('message', onMessage);
    await redis.unsubscribe(channel);
  };
}

if (import.meta.main) {
  const subscriber = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');
  subscriber.on('error', () => console.error('Redis connection unavailable'));
  try {
    const stop = await startSubscriber(subscriber, ({ type, priority, timestamp }) => {
      console.log(JSON.stringify({ type, priority, timestamp }));
    });
    console.log('Subscribed to notifications channel');
    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, async () => {
        try { await stop(); } finally { subscriber.disconnect(); }
      });
    }
  } catch {
    console.error('Failed to subscribe to notifications channel');
    subscriber.disconnect();
    process.exitCode = 1;
  }
}
