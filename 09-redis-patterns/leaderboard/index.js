export async function topScores(redis, key, limit = 10) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError('Limit must be 1–100');
  const flat = await redis.zrevrange(key, 0, limit - 1, 'WITHSCORES');
  if (!Array.isArray(flat) || flat.length % 2 !== 0) throw new TypeError('Invalid score reply');
  const rows = [];
  for (let i = 0; i < flat.length; i += 2) {
    const scoreText = flat[i + 1];
    const score = Number(scoreText);
    if (typeof flat[i] !== 'string' || typeof scoreText !== 'string' || !scoreText.trim() || !Number.isFinite(score)) throw new TypeError('Invalid score');
    rows.push({ member: flat[i], score, position: i / 2 + 1 });
  }
  return rows;
}
