import express from 'express';
import Redis from 'ioredis';

const queueKey = 'queue:emails';

export function createApp(redis) {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/send-email', async (req, res) => {
    const to = typeof req.body?.to === 'string' ? req.body.to.trim() : '';
    if (to.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return res.status(400).json({ error: 'A valid to address is required' });
    }
    const subject = typeof req.body.subject === 'string' ? req.body.subject.trim() : '';
    const body = typeof req.body.body === 'string' ? req.body.body : '';
    await redis.lpush(queueKey, JSON.stringify({
      to, subject: subject || 'No Subject', body: body || 'No content',
      createdAt: new Date().toISOString(),
    }));
    return res.status(202).json({ message: 'Simulated email queued' });
  });

  app.post('/emails/process-one', async (_req, res) => {
    const job = await redis.rpop(queueKey);
    if (!job) return res.status(404).json({ message: 'No email to process' });
    return res.json({ email: JSON.parse(job), simulated: true });
  });

  // Processing removes an item; prevent browser prefetch from doing it.
  app.get('/emails/process-one', (_req, res) => res.set('Allow', 'POST').status(405).end());

  app.get('/emails/status', async (_req, res) => {
    const pending = await redis.llen(queueKey);
    return res.json({ pending });
  });

  return app;
}

if (import.meta.main) {
  const redis = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');
  redis.on('error', () => console.error('Redis connection unavailable'));
  createApp(redis).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
