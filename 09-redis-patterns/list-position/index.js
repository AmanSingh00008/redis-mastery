export async function listPosition(redis,key,value) {
  if(typeof value!=='string') throw new TypeError('Value must be a string');
  const position=await redis.lpos(key,value);
  if(position!==null&&(!Number.isSafeInteger(position)||position<0)) throw new Error('Invalid list position');
  return position;
}
