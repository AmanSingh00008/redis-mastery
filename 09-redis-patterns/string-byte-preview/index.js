/** Read a small byte slice without fetching a whole cached binary value. */
export async function readCacheBytes(redis, key, start, length) {
  if (typeof key !== 'string' || !key.trim() ||
      !Number.isSafeInteger(start) || start < 0 ||
      !Number.isSafeInteger(length) || length < 1 || length > 4096 ||
      !Number.isSafeInteger(start + (length - 1))) {
    throw new TypeError('Expected a key, non-negative safe offset and length 1–4096');
  }
  const bytes = await redis.getrangeBuffer(key, start, start + (length - 1));
  if (!Buffer.isBuffer(bytes) || bytes.length > length) throw new Error('Unexpected GETRANGE reply');
  return bytes;
}
