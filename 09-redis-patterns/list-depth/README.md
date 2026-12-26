# Inspect queue depth

[LLEN](https://redis.io/docs/latest/commands/llen/) is an O(1) count of entries in a list. It returns zero for a missing key; WRONGTYPE is a server error, not an empty list. Use depth for a queue backlog metric, not a guarantee that a subsequent pop will succeed (another worker may claim an item first).

Offline command-contract tests: `node --test index.test.js`.
