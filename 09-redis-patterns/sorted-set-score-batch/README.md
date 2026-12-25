# Batch leaderboard score reads

[ZMSCORE](https://redis.io/docs/latest/commands/zmscore/) (Redis 6.2+) lets you request scores for selected members in one command instead of sending individual ZSCORE calls. Each position corresponds to the requested member, with null for missing members. This example is for an ioredis-style RESP2 client returning score strings, and deliberately limits request size and requires finite scores.

Run offline command-contract tests: `node --test index.test.js`.
