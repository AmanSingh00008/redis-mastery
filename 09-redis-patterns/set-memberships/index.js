export async function addTag(redis, key, tag) {
  if (typeof tag !== 'string' || !tag.trim() || tag.length > 80) throw new TypeError('Invalid tag');
  const changed = await redis.sadd(key, tag.trim());
  return { added: changed === 1 };
}
export async function hasTag(redis, key, tag) {
  if (typeof tag !== 'string' || !tag.trim() || tag.length > 80) throw new TypeError('Invalid tag');
  return (await redis.sismember(key, tag.trim())) === 1;
}
