export async function getCachedJson(redis, key, load, ttlSeconds = 60) {
  if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1 || ttlSeconds > 3600) {
    throw new RangeError('Cache TTL must be 1–3600 seconds');
  }
  try {
    const raw = await redis.get(key);
    if (raw !== null) return { value: JSON.parse(raw), source: 'cache' };
  } catch {
    // A missing/corrupt/unreachable cache must not prevent an origin read.
  }
  const value = await load();
  try {
    const serialized = JSON.stringify(value);
    if (serialized !== undefined) await redis.set(key, serialized, 'EX', ttlSeconds);
  } catch {
    // The authoritative origin result is still usable after a failed cache write.
  }
  return { value, source: 'origin' };
}
