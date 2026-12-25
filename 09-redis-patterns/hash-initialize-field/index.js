/** Create a default hash field once without overwriting an existing value. */
export async function initializeField(redis, key, field, value) {
  if (typeof field !== 'string' || typeof value !== 'string') throw new TypeError('Expected string field and value');
  const result = await redis.hsetnx(key, field, value);
  if (result !== 0 && result !== 1) throw new Error('Unexpected HSETNX reply');
  return result === 1;
}
