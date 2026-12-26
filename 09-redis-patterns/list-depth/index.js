/** Inspect queue depth without fetching or removing any list entries. */
export async function queueDepth(redis, key) {
  if (typeof key !== 'string' || !key.trim()) throw new TypeError('A queue key is required');
  const count = await redis.llen(key);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Unexpected LLEN reply');
  return count;
}
