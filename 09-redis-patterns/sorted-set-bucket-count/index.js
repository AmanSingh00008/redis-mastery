export async function countScoreBucket(redis, key, minimum, maximum) {
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum > maximum) {
    throw new TypeError('Expected ordered finite scores');
  }
  const count = await redis.zcount(key, minimum, maximum);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid score bucket count');
  return count;
}
