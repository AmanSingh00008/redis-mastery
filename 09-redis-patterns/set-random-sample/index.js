/** Get up to 100 distinct candidate values without mutating the set. */
export async function sampleMembers(redis, key, count) {
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new RangeError('Count must be 1–100');
  const members = await redis.srandmember(key, count);
  if (!Array.isArray(members) || members.length > count ||
      members.some(x => typeof x !== 'string') || new Set(members).size !== members.length) {
    throw new Error('Unexpected SRANDMEMBER reply');
  }
  return members;
}
