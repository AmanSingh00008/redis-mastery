/** Count overlapping members without downloading either set; optionally cap the result. */
export async function countOverlap(redis, keys, limit = 0) {
  if (!Array.isArray(keys) || keys.length < 2 || keys.length > 50 ||
      keys.some(key => typeof key !== 'string' || key.length === 0)) {
    throw new TypeError('Expected 2 to 50 non-empty set keys');
  }
  if (!Number.isSafeInteger(limit) || limit < 0) throw new TypeError('Expected nonnegative count limit');
  const count = await redis.sintercard(keys.length, ...keys, 'LIMIT', limit);
  if (!Number.isSafeInteger(count) || count < 0 || (limit > 0 && count > limit)) {
    throw new Error('Unexpected SINTERCARD count');
  }
  return { count, possiblyCapped: limit > 0 && count === limit };
}
