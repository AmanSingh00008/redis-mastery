# Bounded score-range query

Query a limited slice by inclusive scores, with a safe page size. Large offsets can become expensive; concurrent changes can move rows between pages.

Use a local Redis instance with synthetic demo keys only. The helper accepts an ioredis-style client. Run offline command-contract tests with `node --test index.test.js`.
