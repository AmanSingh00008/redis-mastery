/** Sample a bounded number of distinct hash fields and their values (Redis 6.2+, RESP2). */
export async function sampleHashFields(redis, key, count = 10) {
  if (typeof key !== 'string' || !key.trim()) throw new TypeError('Expected a hash key');
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new RangeError('Count must be 1–100');
  const reply = await redis.hrandfield(key, count, 'WITHVALUES');
  if (!Array.isArray(reply) || reply.length % 2 || reply.length > count * 2) {
    throw new TypeError('Invalid HRANDFIELD response');
  }
  const seen = new Set();
  const fields = [];
  for (let i = 0; i < reply.length; i += 2) {
    const [field, value] = [reply[i], reply[i + 1]];
    if (typeof field !== 'string' || typeof value !== 'string' || seen.has(field)) throw new TypeError('Invalid hash sample pair');
    seen.add(field);
    fields.push({ field, value });
  }
  return fields;
}
