# Bounded byte preview with GETRANGE

For a cached byte string, inspect a small slice without downloading the entire value. Redis GETRANGE uses inclusive byte offsets, not character indexes; ioredis's `getrangeBuffer` preserves binary bytes even when a multibyte character crosses the boundary.

- In a disposable demo Redis database, set `demo:preview` to any sample text. Invoke `readCacheBytes(redis, 'demo:preview', 0, 128)` on your ioredis client.
- Requests are capped at 4 KiB; offsets must be safe non-negative integers.
- A missing key or an offset beyond the stored value returns an empty buffer: this is not proof of key existence.
- Multiple reads aren't a snapshot if another client updates the value between requests. Decode UTF-8 only after assembling complete characters or use a streaming decoder.

Command reference: https://redis.io/docs/latest/commands/getrange/

Offline mocked command-contract tests: `node --test 09-redis-patterns/string-byte-preview/index.test.js` from the repository root.
