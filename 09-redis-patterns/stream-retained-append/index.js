/** Append a non-critical diagnostic event, with an exact retention cap. */
export async function appendRetainedEvent(redis, key, fields, maxLength = 1000) {
  if (typeof key !== 'string' || !key.trim() ||
      !Number.isInteger(maxLength) || maxLength < 1 || maxLength > 10000 ||
      !Array.isArray(fields) || fields.length < 1 || fields.length > 20) {
    throw new TypeError('Expected stream key, 1–20 field pairs and retention of 1–10000 entries');
  }
  const args = [];
  const names = new Set();
  for (const pair of fields) {
    if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' ||
        !pair[0].trim() || typeof pair[1] !== 'string' || names.has(pair[0])) {
      throw new TypeError('Expected unique non-empty field names and string values');
    }
    names.add(pair[0]);
    args.push(...pair);
  }
  const id = await redis.xadd(key, 'MAXLEN', '=', maxLength, '*', ...args);
  if (typeof id !== 'string' || !/^\d+-\d+(?![\s\S])/.test(id) ||
      id.split('-').some(part => BigInt(part) > 18446744073709551615n) ||
      id.split('-').every(part => BigInt(part) === 0n)) {
    throw new Error('Unexpected XADD ID');
  }
  return id;
}
