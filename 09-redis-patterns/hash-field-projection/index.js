export async function projectHashFields(redis,key,fields) {
  if (!Array.isArray(fields)||fields.length<1||fields.length>100||fields.some(field=>typeof field!=='string'||!field)) throw new RangeError('Expected 1–100 nonempty fields');
  const values=await redis.hmget(key,...fields);
  if (!Array.isArray(values)||values.length!==fields.length) throw new Error('Invalid HMGET response');
  return fields.map((field,i)=>({field,value:values[i],present:values[i]!==null}));
}
