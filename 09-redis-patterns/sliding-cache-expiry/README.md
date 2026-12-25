# Sliding expiration for cache reads

[GETEX](https://redis.io/docs/latest/commands/getex/) (Redis 6.2+) returns an existing string and applies a TTL in one operation. It avoids the race between GET and EXPIRE, where a concurrent writer could replace the value between commands. The example uses an ioredis-style client and refreshes a cache entry on read; it does not create missing entries. Frequently read entries may survive indefinitely, so prefer fixed expiration for entries requiring periodic revalidation. Never use this pattern to extend authorization/session lifetimes automatically.

Try with a disposable local Redis instance and demo keys. Run offline command-contract tests: `node --test index.test.js`.
