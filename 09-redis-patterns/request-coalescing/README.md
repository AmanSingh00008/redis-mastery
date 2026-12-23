# Coalesce concurrent cache-miss work in one process

Place the coalescer around a cache-miss loader, not around unrelated requests. Concurrent callers in one process share pending work; once it finishes, later calls can load again. This does not coordinate multiple Node processes or substitute for distributed locking.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/request-coalescing/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
