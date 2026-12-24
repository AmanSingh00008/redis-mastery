# HyperLogLog visitor estimates

PFADD updates an approximate-cardinality structure; its return value indicates whether internal registers changed, not whether the visitor is new. PFCOUNT estimates distinct elements and returns zero for a missing key. Use synthetic identifiers only: this is not an exact billing, authentication or uniqueness check.

Run offline command-contract tests: `node --test index.test.js`. The helper accepts an ioredis-style local client.
