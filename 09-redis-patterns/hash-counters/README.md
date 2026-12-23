# Read and increment validated hash counters

Redis HINCRBY increments one hash field atomically, avoiding a read-modify-write race. Store counters for a single object in a hash. This helper uses JavaScript safe integers for reads and positive increments; Redis itself supports signed 64-bit counters.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/hash-counters/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
