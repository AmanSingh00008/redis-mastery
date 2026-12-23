# sorted set rank

ZREVRANK returns a zero-based ranking (highest score first), or null if the member does not exist. Convert to a user-visible 1-based rank without confusing the first-ranked member with a missing member.

Run offline contract tests with `node --test index.test.js` from this folder. Pass an ioredis-compatible client for real use. Tests do not require a Redis server or perform network calls.
