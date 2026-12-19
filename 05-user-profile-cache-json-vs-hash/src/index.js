import express from 'express';
import Redis from 'ioredis';

export function createApp(redis) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/user/:userId', async (req, res) => {
    if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Expected a profile object' });
    }
    await redis.set(`user:${req.params.userId}:json`, JSON.stringify(req.body));
    res.json({ savedAs: 'json' });
  });

  app.get('/user/:userId', async (req, res) => {
    const raw = await redis.get(`user:${req.params.userId}:json`);
    res.json({ user: raw === null ? null : JSON.parse(raw) });
  });

  return app;
}

if (import.meta.main) {
  const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');
  redis.on('error', () => console.error('Redis connection unavailable'));
  createApp(redis).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
