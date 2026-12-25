/** GETDEL atomically consumes a disposable string value; null means no value remained. */
export async function consumePendingDraft(redis, key) {
  const value = await redis.getdel(key);
  if (value !== null && typeof value !== 'string') throw new Error('Unexpected GETDEL value');
  return value;
}
