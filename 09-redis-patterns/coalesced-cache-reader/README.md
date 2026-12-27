# Combine cache-aside and process-local request coalescing

Use `createCoalescedCacheReader(redis, loadByKey, 60)` once per process/data source. Concurrent requests for the same key share one cache lookup, one origin load on a miss, and one cache write. A later request reads the cache normally; concurrent different keys stay independent. Rejecting origin work clears the pending entry so a retry is possible. If Redis is unavailable, the origin can still serve requests.

This is not a distributed lock: each process owns its own pending map. Use a stable key that includes all relevant data-source and context dimensions; do not share cached values across tenants or permission boundaries.

Run `node --test 09-redis-patterns/coalesced-cache-reader/index.test.js` (Node 24). The tests use the real cache/coalescing helpers with an in-memory Redis adapter; they do not contact Redis.
