# Add cache-aside reads with bounded TTL and origin fallback

Inject an ioredis client and your read-only database function into `getCachedJson`. The cache is an optimization: Redis outages do not hide an origin result. Invalidate keys after writes to prevent stale reads; a TTL alone is not a consistency guarantee.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/cache-aside/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
