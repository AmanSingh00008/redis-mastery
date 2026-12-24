# Count existing keys using bounded pipeline

Pipeline individual EXISTS calls for an inventory; duplicates are removed before querying. The result is observational and may change immediately.

Use a local Redis instance with synthetic demo keys only. The helper accepts an ioredis-style client. Run offline command-contract tests with `node --test index.test.js`.
