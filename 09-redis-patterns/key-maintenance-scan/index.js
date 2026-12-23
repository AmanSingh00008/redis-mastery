export async function scanBatch(redis,cursor='0',pattern='demo:*',count=100) {
  if(typeof cursor!=='string'||!/^\d+$/.test(cursor)) throw new TypeError('Invalid cursor');
  if(typeof pattern!=='string'||!pattern||pattern.length>200) throw new TypeError('Invalid pattern');
  if(!Number.isInteger(count)||count<1||count>1000) throw new RangeError('Count must be 1–1000');
  const reply=await redis.scan(cursor,'MATCH',pattern,'COUNT',count);
  if(!Array.isArray(reply)||reply.length!==2||typeof reply[0]!=='string'||!/^\d+$/.test(reply[0])||!Array.isArray(reply[1])) throw new Error('Invalid SCAN response');
  return {cursor:reply[0],keys:reply[1],done:reply[0]==='0'};
}
