const MAX_COMPONENT = (1n << 64n) - 1n;

function parseID(value) {
  if (typeof value !== 'string' || !/^\d{1,20}-\d{1,20}(?![\s\S])/.test(value)) return null;
  const parts = value.split('-').map(BigInt);
  return parts.every(part => part <= MAX_COMPONENT) ? parts : null;
}
function laterThan(a,b) {
  return a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
}

export async function readStream(redis, key, after = '0-0', count = 10) {
  if (typeof key !== 'string' || !key.trim()) throw new TypeError('Expected a stream key');
  let previous = parseID(after);
  if (!previous) throw new TypeError('Expected a stream ID');
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new RangeError('Count must be 1–100');
  const entries = await redis.xrange(key, '(' + after, '+', 'COUNT', count);
  if (!Array.isArray(entries) || entries.length > count) throw new TypeError('Invalid stream response');
  return entries.map(entry => {
    if (!Array.isArray(entry) || entry.length !== 2) throw new TypeError('Invalid stream entry');
    const [id, fields] = entry;
    const parsed = parseID(id);
    if (!parsed || !laterThan(parsed, previous)) throw new TypeError('Invalid or out-of-order stream ID');
    previous = parsed;
    if (!Array.isArray(fields) || fields.length === 0 || fields.length % 2 ||
        fields.some(field => typeof field !== 'string')) throw new TypeError('Invalid field list');
    const pairs = [];
    for (let i = 0; i < fields.length; i += 2) pairs.push([fields[i], fields[i+1]]);
    return { id, pairs };
  });
}
