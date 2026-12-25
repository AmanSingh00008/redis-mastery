/** Check up to 100 candidates in one command while retaining caller order. */
export async function checkMemberships(redis, key, members) {
  if (!Array.isArray(members) || members.length > 100 || members.some(x => typeof x !== 'string')) {
    throw new TypeError('Expected up to 100 string members');
  }
  if (!members.length) return [];
  const flags = await redis.smismember(key, ...members);
  if (!Array.isArray(flags) || flags.length !== members.length ||
      flags.some(x => x !== 0 && x !== 1)) throw new Error('Unexpected SMISMEMBER reply');
  return members.map((member, index) => ({ member, present: flags[index] === 1 }));
}
