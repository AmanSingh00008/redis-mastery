export async function expireIfPersistent(redis, key, seconds) {
  if (!Number.isSafeInteger(seconds) || seconds <= 0) {
    throw new TypeError('Expiration must be a positive safe integer');
  }
  const result = await redis.expire(key, seconds, 'NX');
  if (result !== 0 && result !== 1) throw new Error('Unexpected EXPIRE result');
  return result === 1;
}
