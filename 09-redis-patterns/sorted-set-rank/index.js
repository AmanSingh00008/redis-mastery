export async function getDescendingRank(redis,key,member) {
  if(typeof member!=='string'||member.length===0) throw new TypeError('Invalid member');
  const rank=await redis.zrevrank(key,member);
  if(rank===null) return null;
  if (!Number.isSafeInteger(rank)||rank<0||!Number.isSafeInteger(rank+1)) throw new RangeError('Invalid rank');
  return rank+1;
}
