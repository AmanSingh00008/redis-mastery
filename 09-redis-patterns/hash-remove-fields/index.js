/** Remove named optional fields while keeping other fields in the hash. */
export async function removeFields(redis, key, fields) {
  if (typeof key !== 'string' || !key.trim() || !Array.isArray(fields) ||
      fields.length < 1 || fields.length > 100 ||
      !fields.every(field => typeof field === 'string' && field.trim())) {
    throw new TypeError('A hash key and 1–100 non-empty field names are required');
  }
  const unique = [...new Set(fields)];
  const count = await redis.hdel(key, ...unique);
  if (!Number.isSafeInteger(count) || count < 0 || count > unique.length) {
    throw new Error('Unexpected HDEL reply');
  }
  return count;
}
