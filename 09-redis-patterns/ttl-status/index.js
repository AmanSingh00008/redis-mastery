export async function getExpiry(redis, key) {
  const ttl = await redis.ttl(key);
  if (ttl === -2) return { state: 'missing', secondsRemaining: null };
  if (ttl === -1) return { state: 'persistent', secondsRemaining: null };
  if (!Number.isInteger(ttl) || ttl < 0) throw new TypeError('Unexpected Redis TTL');
  return { state: 'expiring', secondsRemaining: ttl };
}
