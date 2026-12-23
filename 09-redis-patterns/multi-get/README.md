# multi get

MGET reads strings in one command preserving input order and duplicates. Redis returns null for missing or non-string keys. On a Redis Cluster all requested keys must share a hash slot; this helper targets standalone Redis.

Run offline contract tests with `node --test index.test.js` from this folder. Pass an ioredis-compatible client for real use. Tests do not require a Redis server or perform network calls.
