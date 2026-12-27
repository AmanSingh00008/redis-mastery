# Create related keys atomically

When a disposable draft has separate body and version keys, creating each key with separate SET NX commands can leave a partially initialized draft. [MSETNX](https://redis.io/docs/latest/commands/msetnx/) creates all supplied string keys when none already exists, or writes nothing if any is present. The helper accepts at most 16 distinct pairs and preserves empty string values.

Example with ioredis: `await createKeysTogether(redis, [['draft:{1}:body', 'hello'], ['draft:{1}:version', '1']])` returns true if created. The hash tag keeps both keys in one Redis Cluster slot. In cluster mode all keys in the command must share a slot. Newly created keys are durable; this is not an atomic multi-key TTL or distributed lock mechanism. Use only dedicated demo keys. On network failure the outcome may be unknown.

Offline command-contract test: `node --test index.test.js` (Node 24). No connection needed.
