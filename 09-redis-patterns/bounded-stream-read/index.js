export async function readStream(redis, key, after = '0-0', count = 10) {
  if (!/^\d+-\d+$/.test(after)) throw new TypeError('Expected a stream ID');
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new RangeError('Count must be 1–100');
  const entries = await redis.xrange(key, '(' + after, '+', 'COUNT', count);
  return entries.map(([id, fields]) => {
    if (!Array.isArray(fields) || fields.length % 2) throw new TypeError('Invalid field list');
    const pairs = [];
    for (let i = 0; i < fields.length; i += 2) pairs.push([fields[i], fields[i+1]]);
    return { id, pairs };
  });
}
