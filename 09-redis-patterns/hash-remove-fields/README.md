# Remove selected hash fields

[HDEL](https://redis.io/docs/latest/commands/hdel/) removes one or more hash fields and counts only fields that existed. A missing hash or field contributes zero. When the last field is deleted Redis removes the hash key itself. This example bounds and deduplicates inputs; no preliminary HGET is needed. The count is about fields removed, not a count of hash keys. This is useful for invalidating a handful of cached optional properties without overwriting unrelated fields.

Offline command-contract tests: `node --test index.test.js`.
