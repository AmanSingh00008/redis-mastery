# Encode cache key parts without delimiter collisions

A cache key is part of a data contract. Encoding components separately prevents a colon in a user-provided identifier from creating a collision. Example: `cacheKey('profile', 'a:b')` creates `profile:a%3Ab`. The helper does not enforce tenant authorization; use trusted tenant IDs.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/key-namespace/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
