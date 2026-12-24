# Conditional expiration

Redis 7 introduced EXPIRE NX: give an existing persistent key a TTL only if it has none. Unlike checking TTL and then setting expiration, the single command avoids a race between workers. A missing key or key with an existing TTL returns false. The helper validates positive integer seconds.

Use an ioredis-style client against synthetic local learning keys. Run the offline command-contract tests with `node --test index.test.js`.
