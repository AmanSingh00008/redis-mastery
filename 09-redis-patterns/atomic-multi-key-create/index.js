/** Create a small set of durable string keys only if every key is absent. */
export async function createKeysTogether(redis, entries) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 16) {
    throw new TypeError('Expected between 1 and 16 key/value pairs');
  }
  const seen = new Set();
  const args = [];
  for (const pair of entries) {
    if (!Array.isArray(pair) || pair.length !== 2 ||
        typeof pair[0] !== 'string' || !pair[0].trim() || typeof pair[1] !== 'string' ||
        seen.has(pair[0])) {
      throw new TypeError('Expected distinct non-empty keys and string values');
    }
    seen.add(pair[0]);
    args.push(...pair);
  }
  const reply = await redis.msetnx(...args);
  if (reply !== 0 && reply !== 1) throw new Error('Unexpected MSETNX reply');
  return reply === 1;
}
