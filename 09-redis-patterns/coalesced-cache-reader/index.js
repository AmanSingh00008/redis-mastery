import { getCachedJson } from '../cache-aside/index.js';
import { createCoalescer } from '../request-coalescing/index.js';

/** Create a process-local cache reader for one authoritative data source. */
export function createCoalescedCacheReader(redis, load, ttlSeconds = 60) {
  if (typeof load !== 'function') throw new TypeError('Expected an origin loader');
  if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1 || ttlSeconds > 3600) {
    throw new RangeError('Cache TTL must be 1–3600 seconds');
  }
  const run = createCoalescer();
  return key => {
    if (typeof key !== 'string' || !key.trim()) throw new TypeError('Expected a cache key');
    // Share the whole cache check + origin load + cache write, not just the loader.
    return run(key, () => getCachedJson(redis, key, () => load(key), ttlSeconds));
  };
}
