# hash field projection

HMGET requests only known fields instead of loading an entire hash. Null marks a missing field; empty strings are present values. Returning entries also avoids treating field names as object properties.

Run offline contract tests with `node --test index.test.js` from this folder. Pass an ioredis-compatible client for real use. Tests do not require a Redis server or perform network calls.
