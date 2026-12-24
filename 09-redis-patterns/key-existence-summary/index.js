export async function existingKeys(redis,keys) {
  if(!Array.isArray(keys)||keys.length>100||keys.some(k=>typeof k!=='string'||!k)) throw new RangeError('Expected up to 100 nonempty keys');
  const unique=[...new Set(keys)];
  if(!unique.length) return {existing:[],missing:[]};
  const pipeline=redis.pipeline();
  for(const key of unique) pipeline.exists(key);
  const reply=await pipeline.exec();
  if(!Array.isArray(reply)||reply.length!==unique.length) throw new Error('Invalid pipeline response');
  const result={existing:[],missing:[]};
  reply.forEach(([error,value],i)=>{if(error) throw error;if(value!==0&&value!==1) throw new Error('Invalid EXISTS result');result[value===1?'existing':'missing'].push(unique[i]);});
  return result;
}
