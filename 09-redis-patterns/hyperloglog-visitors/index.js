export async function recordVisitor(redis, key, visitorId) {
  if (typeof visitorId !== 'string' || !visitorId.trim()) {
    throw new TypeError('Expected nonempty visitor identifier');
  }
  const result = await redis.pfadd(key, visitorId);
  if (result !== 0 && result !== 1) throw new Error('Unexpected PFADD reply');
  return { estimateMayHaveChanged: result === 1 };
}

export async function estimateVisitors(redis, key) {
  const estimate = await redis.pfcount(key);
  if (!Number.isSafeInteger(estimate) || estimate < 0) {
    throw new Error('Invalid HyperLogLog estimate');
  }
  return estimate;
}
