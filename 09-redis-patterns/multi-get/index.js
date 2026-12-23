export async function readOptionalStrings(redis,keys) {
  if (!Array.isArray(keys)||keys.length<1||keys.length>100||keys.some(key=>typeof key!=='string'||!key)) throw new RangeError('Expected 1–100 nonempty keys');
  const values=await redis.mget(...keys);
  if (!Array.isArray(values)||values.length!==keys.length) throw new Error('Invalid MGET response');
  return keys.map((key,i)=>({key,value:values[i]}));
}
