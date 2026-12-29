/** Atomically remove up to limit items from the head of a disposable list (Redis 6.2+). */
export async function popListBatch(redis, key, limit = 10) {
  if (typeof key !== 'string' || !key.trim()) throw new TypeError('Expected a list key');
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError('Limit must be 1–100');
  const items = await redis.lpop(key, limit);
  if (items === null) return [];
  if (!Array.isArray(items) || items.length > limit || items.some(item => typeof item !== 'string')) {
    throw new TypeError('Invalid LPOP response');
  }
  return items;
}
