# Decode bounded Redis stream batches with stable field pairs

Append synthetic data with `XADD demo:stream * kind order-created` and pass the previous returned ID as the next cursor. Redis 6.2+ exclusive XRANGE bounds avoid delivering the same cursor entry twice. This is a bounded read demonstration, not consumer-group delivery or retention management.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/bounded-stream-read/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.

Stream ID components are validated as unsigned 64-bit integers and compared exactly. Malformed, repeated, out-of-order, or over-limit replies are rejected so they cannot silently move the caller's cursor backwards.
