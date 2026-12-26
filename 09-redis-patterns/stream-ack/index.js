/** Acknowledge one successfully processed stream message in its consumer group. */
export async function acknowledgeStreamMessage(redis, key, group, id) {
  if (typeof key !== 'string' || !key.trim() ||
      typeof group !== 'string' || !group.trim() ||
      typeof id !== 'string' || !/^\d+-\d+(?![\s\S])/.test(id)) {
    throw new TypeError('Stream key, consumer group and explicit message ID are required');
  }
  const result = await redis.xack(key, group, id);
  if (result !== 0 && result !== 1) throw new Error('Unexpected XACK reply');
  return result === 1;
}
