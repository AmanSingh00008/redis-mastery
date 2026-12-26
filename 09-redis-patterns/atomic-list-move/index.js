/** Claim the oldest queued item without deleting it from the processing list. */
export async function claimQueuedItem(redis, ready, processing) {
  if (typeof ready !== 'string' || !ready.trim() ||
      typeof processing !== 'string' || !processing.trim() || ready === processing) {
    throw new TypeError('Ready and processing must be distinct non-empty keys');
  }
  const result = await redis.lmove(ready, processing, 'LEFT', 'RIGHT');
  if (result !== null && typeof result !== 'string') throw new Error('Unexpected LMOVE reply');
  return result;
}
