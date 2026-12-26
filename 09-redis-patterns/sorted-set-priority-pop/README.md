# Pop a priority batch atomically

[ZPOPMIN](https://redis.io/docs/latest/commands/zpopmin/) removes up to the requested number of lowest-scoring members in one command and returns member/score pairs. The ioredis RESP2 client exposes pairs as a flat array; this example preserves the Redis score text rather than round it. Redis 5+. Empty sets yield an empty array. Use only a disposable demo key; popping is destructive and does not implement retries or a durable job queue. If a response is lost after Redis executes the command, the removed members are not automatically restored.

Offline command-contract test: `node --test index.test.js`.
