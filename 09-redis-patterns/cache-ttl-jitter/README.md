# Stagger cache expiry with TTL jitter

A cache populated for many keys in one batch may expire them at the same moment. Distribute the expiry times by choosing a randomized integer TTL for each new cached entry.

```js
const result = await getJitteredCachedJson(redis, 'demo:product:42', loadProduct, 60, 5);
```

Import the function from `index.js` and supply an ioredis client and a demo origin loader. This uses the existing cache-aside example: a miss loads the source, caches serializable JSON with `SET ... EX` and returns the origin result even when Redis is unavailable. Hits don't extend expiry. The example chooses 55–65 seconds inclusive; the entire window must be within 1–3600 seconds.

Choose the upper bound based on tolerated staleness. Jitter spreads expiry across *different* keys; concurrent readers missing the same hot key may still cause duplicate database reads. See the coalesced-cache-reader example for process-local request coalescing; it is not cross-instance coordination.

Offline mocked tests: `node --test 09-redis-patterns/cache-ttl-jitter/index.test.js` from the repository root (Node 24).
