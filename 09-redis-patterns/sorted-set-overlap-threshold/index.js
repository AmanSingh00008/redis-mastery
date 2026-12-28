/** Determine whether a group of sorted-set cohorts overlaps at least threshold members. */
export async function sortedCohortsOverlap(redis, keys, threshold) {
  if (!Array.isArray(keys) || keys.length < 2 || keys.length > 16 ||
      keys.some(key => typeof key !== 'string' || !key.trim()) ||
      new Set(keys).size !== keys.length ||
      !Number.isSafeInteger(threshold) || threshold < 1 || threshold > 10000) {
    throw new TypeError('Expected 2–16 distinct keys and threshold 1–10000');
  }
  const count = await redis.call('ZINTERCARD', keys.length, ...keys, 'LIMIT', threshold);
  if (!Number.isSafeInteger(count) || count < 0 || count > threshold) throw new Error('Unexpected ZINTERCARD reply');
  return {count, reachedThreshold:count === threshold};
}
