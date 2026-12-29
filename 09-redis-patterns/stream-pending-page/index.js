/** Read a bounded window of pending message deliveries without changing ownership. */
export async function pendingStreamPage(redis, key, group, count = 20, afterId = null, filters = {}) {
  if (!filters || typeof filters !== 'object' || Array.isArray(filters) ||
      Object.keys(filters).some(name => name !== 'minIdleMs' && name !== 'consumer')) {
    throw new TypeError('Valid optional idle time and consumer filters are required');
  }
  const {minIdleMs = null, consumer = null} = filters;
  if ((minIdleMs !== null && (!Number.isSafeInteger(minIdleMs) || minIdleMs < 0)) ||
      (consumer !== null && (typeof consumer !== 'string' || !consumer.trim()))) {
    throw new TypeError('Valid optional idle time and consumer filters are required');
  }
  if (typeof key !== 'string' || !key.trim() || typeof group !== 'string' || !group.trim() ||
      !Number.isInteger(count) || count < 1 || count > 100 ||
      (afterId !== null && (typeof afterId !== 'string' || !/^\d+-\d+(?![\s\S])/.test(afterId)))) {
    throw new TypeError('Valid stream, group, count (1-100), and optional explicit cursor are required');
  }
  const args = [key, group];
  if (minIdleMs !== null) args.push('IDLE', minIdleMs);
  args.push(afterId === null ? '-' : '(' + afterId, '+', count);
  if (consumer !== null) args.push(consumer);
  const rows = await redis.xpending(...args);
  if (!Array.isArray(rows) || rows.length > count) throw new Error('Unexpected XPENDING reply');
  const messages = rows.map(row => {
    if (!Array.isArray(row) || row.length !== 4 ||
        typeof row[0] !== 'string' || !/^\d+-\d+(?![\s\S])/.test(row[0]) ||
        typeof row[1] !== 'string' || !Number.isSafeInteger(row[2]) || row[2] < 0 ||
        !Number.isSafeInteger(row[3]) || row[3] < 0 ||
        (minIdleMs !== null && row[2] < minIdleMs) ||
        (consumer !== null && row[1] !== consumer)) throw new Error('Unexpected XPENDING delivery');
    return { id: row[0], consumer: row[1], idleMs: row[2], deliveryCount: row[3] };
  });
  return { messages, nextCursor: messages.length === count ? messages.at(-1).id : null };
}
