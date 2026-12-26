# Acknowledging a moved queue item

After the [LMOVE exercise](../atomic-list-move/README.md), acknowledge a successfully completed job with [LREM](https://redis.io/docs/latest/commands/lrem/). Enqueue a unique serialized ID for each logical job; the acknowledgment removes exactly one matching value from the processing list. Missing values return false, not proof that processing has succeeded. Avoid reusing IDs across attempts, and coordinate recovery and acknowledgment to prevent a late worker from acknowledging another attempt. This is not a complete durable job queue or exactly-once execution guarantee.

Offline command-contract tests: `node --test index.test.js`.
