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

  app.post('/user/:userId/hash', async (req, res) => {
    const fields = Object.entries(req.body ?? {});
    if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object' ||
        !fields.length || fields.some(([key, value]) => !key || typeof value !== 'string')) {
      return res.status(400).json({ error: 'Expected one or more string fields' });
    }
    await redis.hset(`user:${req.params.userId}:hash`, ...fields.flat());
    res.json({ savedAs: 'hash' });
  });

  app.get('/user/:userId/hash', async (req, res) => {
    const profile = await redis.hgetall(`user:${req.params.userId}:hash`);
    res.json({ user: Object.keys(profile).length ? profile : null });
  });

  app.delete('/user/:userId', async (req, res) => {
    const key = `user:${req.params.userId}`;
    await redis.del(key + ':json', key + ':hash');
    res.status(204).end();
  });

  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Profile body too large' });
    return res.status(503).json({ error: 'Profile cache unavailable' });
  });

  return app;
}

if (import.meta.main) {
  const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');
  redis.on('error', () => console.error('Redis connection unavailable'));
  createApp(redis).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
