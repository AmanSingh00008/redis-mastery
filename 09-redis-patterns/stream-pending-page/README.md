# Inspect stream pending deliveries

[XPENDING](https://redis.io/docs/latest/commands/xpending/) with a bounded range lists each pending message ID, consumer, idle duration in milliseconds and delivery count. Pass `nextCursor` back as `afterId` for the next page. A full page may be the last one; an extra request can return nothing. Exclusive ranges require Redis 6.2+. A live changing pending list is not a consistent snapshot. The exercise observes deliveries only: it does not reclaim, delete or acknowledge them.

Offline command-contract test: `node --test index.test.js`.

To diagnose a worker with potentially abandoned messages, use Redis 6.2+ server-side filtering:

```js
const filters = { minIdleMs: 60_000, consumer: 'worker-a' };
// Inspect at most 20 pending deliveries idle for at least one minute.
const page = await pendingStreamPage(redis, 'events', 'workers', 20, null, filters);
if (page.nextCursor) {
  const next = await pendingStreamPage(redis, 'events', 'workers', 20, page.nextCursor, filters);
}
```

Both options are independent and optional. Keep the same filter values when paging. A small count bounds returned rows but does not bound Redis's scan of pending entries when using the IDLE filter; on a large pending list, avoid high-frequency polling. Idle messages are candidates for investigation, not proof the owning worker failed.

IDs are compared as exact unsigned 64-bit component pairs, not JavaScript numbers or lexicographically ordered strings. A reply that is out of order or fails to advance beyond the exclusive cursor is rejected rather than returning a cursor that could stall pagination.
