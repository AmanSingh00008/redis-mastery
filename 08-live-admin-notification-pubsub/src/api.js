import Redis from 'ioredis';
import express from 'express';
import { channel, notificationData } from './protocol.js';

export function createApp(redis) {
  const app = express();
  app.use(express.json({ limit: '8kb' }));

  app.post('/publish/notification', async (req, res) => {
    const data = notificationData(req.body);
    if (!data) return res.status(400).json({ error: 'Expected userId, type, message, and an optional valid priority' });

    try {
      const subscribers = await redis.publish(channel, JSON.stringify({ ...data, timestamp: new Date().toISOString() }));
      return res.json({ success: true, subscribers });
    } catch {
      return res.status(503).json({ error: 'Notification publisher unavailable' });
    }
  });
  return app;
}

if (import.meta.main) {
  const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
  });
  redis.on('error', () => console.error('Redis connection unavailable'));
  createApp(redis).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
