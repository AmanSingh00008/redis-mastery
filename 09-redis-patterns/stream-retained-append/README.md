# Retain a fixed number of recent diagnostic events

`XADD demo:events MAXLEN = 1000 * type status` appends and trims together, avoiding a separate trimming call. Redis assigns the ID. Exact MAXLEN bounds entry count rather than memory bytes; approximate trimming (`~`) is faster but may retain extra entries. Use this example only for disposable diagnostics, never as a durable work queue: trimming may remove entries that a consumer has not processed yet.

Run `node --test 09-redis-patterns/stream-retained-append/index.test.js` (Node 24). Tests use a stub and do not exercise real Redis.

Reference: https://redis.io/docs/latest/commands/xadd/
