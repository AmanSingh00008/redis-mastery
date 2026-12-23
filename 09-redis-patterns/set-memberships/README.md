# Add idempotent tag membership operations using Redis sets

Use sets when an item may belong to the same group only once. SADD returns 1 for a newly added member and 0 for an existing member. Membership is case-sensitive in this lesson; tags are trimmed before storage.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/set-memberships/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
