export async function memberScore(redis,key,member) {
  const raw=await redis.zscore(key,member);
  if(raw===null) return null;
  if(typeof raw!=='string'||!raw.trim()||Number.isNaN(Number(raw))) throw new Error('Invalid score');
  return raw;
}
