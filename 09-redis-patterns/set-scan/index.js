export async function scanSetPage(redis,key,cursor='0',count=50) {
  if(typeof cursor!=='string'||!/^\d+$/.test(cursor)) throw new TypeError('Invalid cursor');
  if(!Number.isInteger(count)||count<1||count>1000) throw new RangeError('Invalid count');
  const reply=await redis.sscan(key,cursor,'COUNT',count);
  if(!Array.isArray(reply)||reply.length!==2||typeof reply[0]!=='string'||!/^\d+$/.test(reply[0])||!Array.isArray(reply[1])) throw new Error('Invalid SSCAN response');
  return {cursor:reply[0],members:reply[1],done:reply[0]==='0'};
}
