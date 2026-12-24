# Incremental set member traversal

Use SSCAN instead of materializing a potentially large set. A nonzero cursor with an empty page is not the end; COUNT is only a hint.

Use a local Redis instance with synthetic demo keys only. The helper accepts an ioredis-style client. Run offline command-contract tests with `node --test index.test.js`.
