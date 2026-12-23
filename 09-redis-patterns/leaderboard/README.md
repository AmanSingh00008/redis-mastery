# Read leaderboard rankings through Redis sorted sets

Use `ZADD demo:score 12.5 a 3 b` locally, then call `topScores(redis, 'demo:score', 2)`. Results use Redis order; equal scores have different positions, not shared competition ranks.

Run the dependency-free contract tests from the repository root with `node --test 09-redis-patterns/leaderboard/index.test.js` (Node 24). Where a Redis client is required, the tests inject a stub and verify command arguments; they do not cover a live Redis instance.
