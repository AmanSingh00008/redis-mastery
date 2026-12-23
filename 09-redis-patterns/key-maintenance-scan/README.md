# key maintenance scan

SCAN iterates keys without KEYS blocking a large keyspace. An empty batch is not necessarily the end; only cursor 0 finishes. COUNT is a hint, not a limit, and duplicates can occur. This demo reads a single batch and never deletes keys.

Run offline contract tests with `node --test index.test.js` from this folder. Pass an ioredis-compatible client for real use. Tests do not require a Redis server or perform network calls.
