export async function readListPage(redis,key,offset=0,limit=20) {
  if (!Number.isSafeInteger(offset)||offset<0) throw new RangeError('Invalid offset');
  if (!Number.isInteger(limit)||limit<1||limit>100||!Number.isSafeInteger(offset+limit)) throw new RangeError('Invalid limit');
  const items=await redis.lrange(key,offset,offset+limit-1);
  return {items,nextOffset:items.length===limit?offset+items.length:null};
}
