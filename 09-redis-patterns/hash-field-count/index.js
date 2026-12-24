export async function hashFieldCount(redis,key) {
  const count=await redis.hlen(key);
  if(!Number.isSafeInteger(count)||count<0) throw new Error('Invalid hash length');
  return count;
}
