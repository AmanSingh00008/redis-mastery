# Incremental hash field traversal

HSCAN returns a cursor and alternating field/value pairs. COUNT is a hint, not a strict limit. Repeat until done even after an empty page; concurrent updates may cause duplicates.

Use a local Redis instance with synthetic demo keys only. The helper accepts an ioredis-style client. Run offline command-contract tests with `node --test index.test.js`.
