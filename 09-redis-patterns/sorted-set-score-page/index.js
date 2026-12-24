export async function scorePage(redis,key,min,max,offset=0,limit=20) {
  if (!Number.isFinite(min)||!Number.isFinite(max)||min>max) throw new RangeError('Invalid score range');
  if (!Number.isSafeInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>100) throw new RangeError('Invalid page');
  const rows=await redis.zrangebyscore(key,min,max,'WITHSCORES','LIMIT',offset,limit);
  if (!Array.isArray(rows)||rows.length%2) throw new Error('Invalid score response');
  const result=[];
  for(let i=0;i<rows.length;i+=2){const score=Number(rows[i+1]); if(!Number.isFinite(score)) throw new Error('Invalid score'); result.push({member:rows[i],score});}
  return result;
}
