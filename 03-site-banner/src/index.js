import express from 'express';
import Redis from 'ioredis';

const BANNER_KEY = 'app:banner';

export function createApp(client) {
  const app = express();
  app.use(express.json({ limit: '4kb' }));
  app.post('/banner', async (req, res) => {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length > 250) {
      return res.status(400).json({ error: 'Enter a banner message between 1 and 250 characters' });
    }
    const ttl = req.body.ttlSeconds;
    if (ttl !== undefined && (!Number.isInteger(ttl) || ttl < 1 || ttl > 86400)) {
      return res.status(400).json({ error: 'ttlSeconds must be an integer from 1 to 86400' });
    }
    if (ttl === undefined) await client.set(BANNER_KEY, message);
    else await client.set(BANNER_KEY, message, 'EX', ttl);
    return res.json({ message: true });
  });
  app.get('/banner', async (_req, res) => {
    const message = await client.get(BANNER_KEY);
    res.json({ message: message ?? 'No banner set.' });
  });
  app.delete('/banner', async (_req, res) => {
    await client.del(BANNER_KEY);
    res.json({ message: true });
  });
  app.get('/banner/exists', async (_req, res) => {
    res.json({ exists: Boolean(await client.exists(BANNER_KEY)) });
  });
  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Banner body too large' });
    return res.status(503).json({ error: 'Banner store unavailable' });
  });
  return app;
}

if (import.meta.main) {
  const client = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');
  client.on('error', () => console.error('Redis connection unavailable'));
  createApp(client).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
