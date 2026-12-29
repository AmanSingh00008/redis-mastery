# Copy a small cache snapshot without clobbering an existing key

Redis 6.2+ supports COPY. Copy a synthetic inventory cache to a versioned snapshot before comparing or replaying changes. The command performs the copy as one operation, without the race between checking whether a destination exists and writing it. The original key is not removed.

```redis
SET demo:{inventory}:v1 '{"stock":12}' EX 60
COPY demo:{inventory}:v1 demo:{inventory}:snapshot
GET demo:{inventory}:snapshot
```

Call `copyCacheSnapshot(redis, source, destination)` with a dedicated demo namespace and an ioredis-compatible client. No REPLACE or database switch is used. It returns true for a successful copy and false for a missing source or existing destination. The false result alone does not identify which condition occurred.

This command may be expensive for large collections and uses more server memory; limit this pattern to known small values. In a Redis Cluster, the two keys must belong to the same hash slot (the matching hash tag in the names above is intentional). This is not a durable backup or a consistency guarantee across several keys. If the connection fails after the write, inspect state instead of blindly retrying; the destination may already exist.

Command reference: https://redis.io/docs/latest/commands/copy/

Mocked command-contract tests: `node --test 09-redis-patterns/cache-snapshot-copy/index.test.js` from the repository root. No Redis server is contacted.
