import express from 'express';
import Redis from 'ioredis';
import mongoose from 'mongoose';

export function createApp(redis, mongo) {
  const app = express();

  const pingRedis = async (_req, res) => {
    try {
      const reply = await redis.ping();
      return res.json({ message: 'Redis reachable', redis: reply });
    } catch {
      return res.status(503).json({ error: 'Redis unavailable' });
    }
  };
  app.get('/redis', pingRedis);

  let pendingMongo;
  app.get('/mongo', async (_req, res) => {
    try {
      if (mongo.connection.readyState !== 1) {
        pendingMongo ??= Promise.resolve().then(() => mongo.connect())
          .finally(() => { pendingMongo = null; });
        await pendingMongo;
      }
      return res.json({ message: 'Connected', DATABASE: mongo.connection.db.databaseName });
    } catch {
      return res.status(503).json({ error: 'MongoDB unavailable' });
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
  const mongo = {
    connection: mongoose.connection,
    connect: () => mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/root', {
      serverSelectionTimeoutMS: 3000,
    }),
  };
  createApp(redis, mongo).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
