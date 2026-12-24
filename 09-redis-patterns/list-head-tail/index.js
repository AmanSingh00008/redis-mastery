export async function readListEdges(redis,key,limit=5) {
  if(!Number.isInteger(limit)||limit<1||limit>50) throw new RangeError('Invalid limit');
  const [first,last]=await Promise.all([redis.lrange(key,0,limit-1),redis.lrange(key,-limit,-1)]);
  if(!Array.isArray(first)||!Array.isArray(last)) throw new Error('Invalid LRANGE response');
  return {first,last};
}
