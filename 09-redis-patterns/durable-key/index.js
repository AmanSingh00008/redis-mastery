/** Remove an existing expiry, reporting whether any expiry was removed. */
export async function removeExpiry(redis, key) {
  if (typeof key !== 'string' || !key.trim()) throw new TypeError('A key is required');
  const result = await redis.persist(key);
  if (result !== 0 && result !== 1) throw new Error('Unexpected PERSIST reply');
  return result === 1;
}
