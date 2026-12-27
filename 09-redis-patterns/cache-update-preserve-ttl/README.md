# Update an existing cache entry without resetting its TTL

On Redis 6.0+, use `SET profile:1 new-value XX KEEPTTL`. The `XX` condition skips missing keys; `KEEPTTL` retains an existing expiry, or leaves a durable key without expiry. Using one command avoids a race with separate TTL and SET calls. Only use it with known string cache keys: SET can replace a key of another type.

Run `node --test 09-redis-patterns/cache-update-preserve-ttl/index.test.js` (Node 24). The tests model the ioredis command contract; they do not connect to Redis.

Reference: https://redis.io/docs/latest/commands/set/
