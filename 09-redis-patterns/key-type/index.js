export async function keyType(redis,key) {
  const type=await redis.type(key);
  if(typeof type!=='string'||!type.length) throw new Error('Invalid type response');
  return type;
}
