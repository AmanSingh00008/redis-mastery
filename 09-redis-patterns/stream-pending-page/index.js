const MAX_STREAM_ID_PART = (1n << 64n) - 1n;

/** Redis stream IDs are a pair of unsigned 64-bit integers. */
function parseStreamId(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{1,20})-(\d{1,20})(?![\s\S])/.exec(value);
  if (!match) return null;
  const id = [BigInt(match[1]), BigInt(match[2])];
  return id.every(part => part <= MAX_STREAM_ID_PART) ? id : null;
}
function strictlyAfter(id, previous) {
  return previous === null || id[0] > previous[0] ||
    (id[0] === previous[0] && id[1] > previous[1]);
}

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
  const after = afterId === null ? null : parseStreamId(afterId);
  if (typeof key !== 'string' || !key.trim() || typeof group !== 'string' || !group.trim() ||
      !Number.isInteger(count) || count < 1 || count > 100 ||
      (afterId !== null && after === null)) {
    throw new TypeError('Valid stream, group, count (1-100), and optional explicit cursor are required');
  }
  const args = [key, group];
  if (minIdleMs !== null) args.push('IDLE', minIdleMs);
  args.push(afterId === null ? '-' : '(' + afterId, '+', count);
  if (consumer !== null) args.push(consumer);
  const rows = await redis.xpending(...args);
  if (!Array.isArray(rows) || rows.length > count) throw new Error('Unexpected XPENDING reply');
  let previous = after;
  const messages = rows.map(row => {
    const id = Array.isArray(row) ? parseStreamId(row[0]) : null;
    if (!Array.isArray(row) || row.length !== 4 ||
        id === null || !strictlyAfter(id, previous) ||
        typeof row[1] !== 'string' || !Number.isSafeInteger(row[2]) || row[2] < 0 ||
        !Number.isSafeInteger(row[3]) || row[3] < 0 ||
        (minIdleMs !== null && row[2] < minIdleMs) ||
        (consumer !== null && row[1] !== consumer)) throw new Error('Unexpected XPENDING delivery');
    previous = id;
    return { id: row[0], consumer: row[1], idleMs: row[2], deliveryCount: row[3] };
  });
  return { messages, nextCursor: messages.length === count ? messages.at(-1).id : null };
}
