# Remove a key's expiration

[PERSIST](https://redis.io/docs/latest/commands/persist/) removes an existing timeout without reading or rewriting the value. It returns 1 on removal and 0 when the key is missing or already has no timeout. This is appropriate only when a key is deliberately promoted to non-expiring state: a non-expiring key can still be evicted by policy or deleted, and is not necessarily persisted to disk.

Offline command-contract tests: `node --test index.test.js`.
