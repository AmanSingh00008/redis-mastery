const DECIMAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?![\s\S])/i;

export async function scorePage(redis, key, min, max, offset = 0, limit = 20) {
  if (typeof key !== 'string' || !key.trim()) throw new TypeError('Invalid key');
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) throw new RangeError('Invalid score range');
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError('Invalid page');
  const rows = await redis.zrangebyscore(key, min, max, 'WITHSCORES', 'LIMIT', offset, limit);
  if (!Array.isArray(rows) || rows.length % 2 || rows.length > 2 * limit) throw new Error('Invalid score response');
  const result = [];
  let previous = -Infinity;
  for (let i = 0; i < rows.length; i += 2) {
    const member = rows[i];
    const raw = rows[i + 1];
    if (typeof member !== 'string' || typeof raw !== 'string' || !DECIMAL.test(raw)) throw new Error('Invalid score');
    const score = Number(raw);
    if (!Number.isFinite(score) || score < min || score > max || score < previous) throw new Error('Invalid score');
    result.push({ member, score });
    previous = score;
  }
  return result;
}
