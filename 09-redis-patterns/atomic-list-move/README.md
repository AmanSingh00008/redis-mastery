# Atomic queue claim with LMOVE

Push jobs with RPUSH; use [LMOVE](https://redis.io/docs/latest/commands/lmove/) (Redis 6.2+) to atomically move the oldest item from the left of the ready list to the right of the processing list. A missing or empty ready list yields null. This avoids the gap between a separate LPOP and RPUSH but does not alone guarantee exactly-once delivery: use unique job IDs, idempotent workers, acknowledgment and a recovery policy. In Redis Cluster both keys must share a hash slot (for example {jobs}:ready and {jobs}:processing).

Offline command-contract tests: `node --test index.test.js`.
