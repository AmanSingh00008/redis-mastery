# Interpret Redis TTL sentinel values explicitly

Redis TTL returns -2 for a missing key, -1 for a persistent key, and nonnegative seconds for an expiring key. Use the helper instead of treating every negative value as an outage. The value is a point-in-time observation.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/ttl-status/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
