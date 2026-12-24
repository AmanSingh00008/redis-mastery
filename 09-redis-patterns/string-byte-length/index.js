export async function stringByteLength(redis,key) {
  const length=await redis.strlen(key);
  if(!Number.isSafeInteger(length)||length<0) throw new Error('Invalid byte length');
  return length;
}
