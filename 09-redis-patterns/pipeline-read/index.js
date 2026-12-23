export async function readKeysInPipeline(redis,keys) {
  if (!Array.isArray(keys)||keys.length<1||keys.length>100||keys.some(key=>typeof key!=='string'||!key)) throw new RangeError('Expected 1–100 nonempty keys');
  const pipeline=redis.pipeline();
  for (const key of keys) pipeline.get(key);
  const rows=await pipeline.exec();
  if (!Array.isArray(rows)||rows.length!==keys.length||rows.some(row=>!Array.isArray(row)||row.length!==2)) throw new Error('Invalid pipeline response');
  return rows.map(([error,value],i)=>({key:keys[i],ok:error==null,value:error==null?value:null}));
}
