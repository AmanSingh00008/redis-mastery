/** Read an existing cache value and atomically refresh its expiration. */
export async function readAndTouch(redis, key, seconds) {
  if (!Number.isSafeInteger(seconds) || seconds <= 0) throw new TypeError('Expected positive TTL seconds');
  const value = await redis.getex(key, 'EX', seconds);
  if (value !== null && typeof value !== 'string') throw new Error('Unexpected GETEX value');
  return value;
}
