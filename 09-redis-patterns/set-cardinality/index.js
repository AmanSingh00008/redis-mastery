export async function setCardinality(redis,key) {
  const size=await redis.scard(key);
  if(!Number.isSafeInteger(size)||size<0) throw new Error('Invalid set cardinality');
  return size;
}
