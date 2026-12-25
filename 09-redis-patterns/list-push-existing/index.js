/** Append to an existing list and return its new length (0 if missing). */
export async function appendIfPresent(redis, key, entry) {
  if (typeof entry !== 'string') throw new TypeError('Expected string entry');
  const count = await redis.rpushx(key, entry);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Unexpected RPUSHX reply');
  return count;
}
