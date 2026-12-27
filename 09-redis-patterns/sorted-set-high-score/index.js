/** Add a player's first score or increase an existing best score atomically. */
export async function recordHighScore(redis, key, member, score) {
  if (typeof key !== 'string' || !key.trim() || typeof member !== 'string' || !member.trim() ||
      typeof score !== 'number' || !Number.isFinite(score)) throw new TypeError('Expected finite score and non-empty key/member');
  const changed = await redis.zadd(key, 'GT', 'CH', score, member);
  if (changed !== 0 && changed !== 1) throw new Error('Unexpected ZADD reply');
  return changed === 1;
}
