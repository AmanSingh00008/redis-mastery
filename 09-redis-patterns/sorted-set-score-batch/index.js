/** Preserve request order and duplicate members in one sorted-set score lookup. */
export async function loadMemberScores(redis, key, members) {
  if (!Array.isArray(members) || members.length > 100 ||
      members.some(member => typeof member !== 'string')) {
    throw new TypeError('Expected up to 100 string members');
  }
  if (!members.length) return [];
  const scores = await redis.zmscore(key, ...members);
  if (!Array.isArray(scores) || scores.length !== members.length) throw new Error('Unexpected ZMSCORE reply');
  return members.map((member, index) => {
    const raw = scores[index];
    if (raw === null) return { member, score: null };
    if (typeof raw !== 'string' || !raw.trim() || !Number.isFinite(Number(raw))) {
      throw new Error('Expected a finite score string');
    }
    return { member, score: Number(raw) };
  });
}
