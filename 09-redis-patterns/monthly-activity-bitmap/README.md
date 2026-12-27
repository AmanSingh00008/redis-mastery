# Track monthly activity with a bitmap

Use one dedicated demo key per actor and calendar month. [SETBIT](https://redis.io/docs/latest/commands/setbit/) at offset day minus one marks activity, and returns the previous bit. Marking a day repeatedly therefore does not increase the distinct-day total. [BITCOUNT](https://redis.io/docs/latest/commands/bitcount/) with the Redis 7+ BIT range counts only offsets 0 through month length minus one (not an entire final byte, including padding).

Example: `await markActivityDay(redis, 'demo:activity:2026-12', 31, 31)`; use `await countActivityDays(redis, 'demo:activity:2026-12', 31)` for total active days. Calculate the actual month length (including leap years) in the calling application. Bounded offsets avoid allocating a huge bitmap. Use only dedicated string bitmap keys, not arbitrary data strings. This records a boolean per day, not event counts or timestamps; expiration is a separate retention decision.

Offline command-contract test: `node --test index.test.js` (Node 24). No connection needed.
