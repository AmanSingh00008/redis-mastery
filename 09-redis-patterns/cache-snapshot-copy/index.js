/** Atomically copy a small cache value to an unused same-database key (Redis 6.2+). */
export async function copyCacheSnapshot(redis, source, destination) {
  for (const key of [source, destination]) {
    if (typeof key !== 'string' || !key.trim()) throw new TypeError('Expected a nonempty cache key');
  }
  if (source === destination) throw new RangeError('Snapshot requires a different destination key');
  // No REPLACE: never overwrite a snapshot that already exists.
  const result = await redis.copy(source, destination);
  if (result !== 0 && result !== 1) throw new TypeError('Unexpected COPY reply');
  return result === 1;
}
