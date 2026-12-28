import { getCachedJson } from '../cache-aside/index.js';

/** Pick an integer TTL in the inclusive, bounded window around a base. */
export function chooseCacheTtl(base, spread, random = Math.random) {
  if (!Number.isInteger(base) || !Number.isInteger(spread) || spread < 0 ||
      base - spread < 1 || base + spread > 3600) {
    throw new RangeError('TTL window must contain integer seconds between 1 and 3600');
  }
  if (spread === 0) return base;
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError('Random sample must be in [0, 1)');
  }
  return base - spread + Math.floor(sample * (2 * spread + 1));
}

/** Read with cache-aside and use a jittered expiry for freshly loaded values. */
export function getJitteredCachedJson(redis, key, load, base = 60, spread = 5, random = Math.random) {
  const ttl = chooseCacheTtl(base, spread, random);
  return getCachedJson(redis, key, load, ttl);
}
