const MAX_CURSOR = '18446744073709551615';

function validCursor(value) {
  return typeof value === 'string' &&
    /^(?:0|[1-9][0-9]*)(?![\s\S])/.test(value) &&
    (value.length < MAX_CURSOR.length ||
      (value.length === MAX_CURSOR.length && value <= MAX_CURSOR));
}

export async function scanBatch(redis, cursor = '0', pattern = 'demo:*', count = 100) {
  if (!validCursor(cursor)) throw new TypeError('Invalid cursor');
  if (typeof pattern !== 'string' || !pattern || pattern.length > 200) throw new TypeError('Invalid pattern');
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw new RangeError('Count must be 1–1000');
  const reply = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', count);
  if (!Array.isArray(reply) || reply.length !== 2 || !validCursor(reply[0]) ||
      !Array.isArray(reply[1]) || !reply[1].every(key => typeof key === 'string')) {
    throw new Error('Invalid SCAN response');
  }
  return { cursor: reply[0], keys: reply[1], done: reply[0] === '0' };
}
