export async function scanHashPage(redis,key,cursor='0',count=50) {
  if (typeof cursor!=='string'||!/^\d+$/.test(cursor)) throw new TypeError('Invalid cursor');
  if (!Number.isInteger(count)||count<1||count>1000) throw new RangeError('Invalid count');
  const reply=await redis.hscan(key,cursor,'COUNT',count);
  if (!Array.isArray(reply)||reply.length!==2||typeof reply[0]!=='string'||!Array.isArray(reply[1])||reply[1].length%2) throw new Error('Invalid HSCAN response');
  const entries=[];
  for(let i=0;i<reply[1].length;i+=2) entries.push([reply[1][i],reply[1][i+1]]);
  return {cursor:reply[0],entries,done:reply[0]==='0'};
}
