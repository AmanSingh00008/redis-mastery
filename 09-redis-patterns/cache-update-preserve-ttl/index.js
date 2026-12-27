/** Replace an existing string cache entry without changing its expiration. */
export async function refreshExistingCache(redis, key, value) {
  if (typeof key !== 'string' || !key.trim() || typeof value !== 'string') {
    throw new TypeError('Expected non-empty key and string value');
  }
  const reply = await redis.set(key, value, 'XX', 'KEEPTTL');
  if (reply !== 'OK' && reply !== null) throw new Error('Unexpected SET reply');
  return reply === 'OK';
}
