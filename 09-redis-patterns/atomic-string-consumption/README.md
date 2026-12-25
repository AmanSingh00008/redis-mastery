# Consume a temporary draft atomically

[GETDEL](https://redis.io/docs/latest/commands/getdel/) (Redis 6.2+) performs retrieval and deletion of a string as one command. It prevents two clients independently reading then deleting the same value. A missing key produces null, not an empty string. Use only disposable demo values whose deletion is intentional; this pattern is not a durable queue. A crash after GETDEL loses the removed value, so use acknowledged stream processing if work must be retried.

Run offline command-contract tests: `node --test index.test.js`. The concurrency test simulates atomic server behavior rather than testing a real Redis process.
