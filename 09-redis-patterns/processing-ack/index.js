/** Acknowledge a successfully processed, uniquely serialized job after LMOVE. */
export async function acknowledgeJob(redis, processingKey, jobId) {
  if (typeof processingKey !== 'string' || !processingKey.trim() ||
      typeof jobId !== 'string' || !jobId.trim()) {
    throw new TypeError('Processing key and unique job ID are required');
  }
  const count = await redis.lrem(processingKey, 1, jobId);
  if (count !== 0 && count !== 1) throw new Error('Unexpected LREM reply');
  return count === 1;
}
