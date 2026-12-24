# sorted set member score

ZSCORE reads an individual member score. Keep Redis's numeric string representation; absent members return null.

Use an ioredis-style local test client and synthetic demo keys. Run offline command-contract tests: `node --test index.test.js`.
