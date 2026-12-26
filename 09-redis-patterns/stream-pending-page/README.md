# Inspect stream pending deliveries

[XPENDING](https://redis.io/docs/latest/commands/xpending/) with a bounded range lists each pending message ID, consumer, idle duration in milliseconds and delivery count. Pass `nextCursor` back as `afterId` for the next page. A full page may be the last one; an extra request can return nothing. Exclusive ranges require Redis 6.2+. A live changing pending list is not a consistent snapshot. The exercise observes deliveries only: it does not reclaim, delete or acknowledge them.

Offline command-contract test: `node --test index.test.js`.
