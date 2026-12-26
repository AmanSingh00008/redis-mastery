/** Atomically remove up to count lowest-scoring members from a demo sorted set. */
export async function popPriorityBatch(redis, key, count = 1) {
  if (typeof key !== 'string' || !key.trim() || !Number.isInteger(count) || count < 1 || count > 100) {
    throw new TypeError('Non-empty key and count between 1 and 100 are required');
  }
  const rows = await redis.zpopmin(key, count);
  if (!Array.isArray(rows) || rows.length % 2 || rows.length > 2 * count) {
    throw new Error('Unexpected ZPOPMIN reply');
  }
  const batch = [];
  for (let i = 0; i < rows.length; i += 2) {
    const member = rows[i];
    const score = rows[i + 1];
    if (typeof member !== 'string' || typeof score !== 'string' || !score.trim() ||
        (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?![\s\S])/i.test(score) && !/^[+-]?inf(?![\s\S])/i.test(score))) {
      throw new Error('Unexpected ZPOPMIN member or score');
    }
    batch.push({ member, score });
  }
  return batch;
}
