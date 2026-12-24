export async function streamTail(redis,key,count=10) {
  if(!Number.isInteger(count)||count<1||count>100) throw new RangeError('Invalid count');
  const rows=await redis.xrevrange(key,'+','-','COUNT',count);
  if(!Array.isArray(rows)) throw new Error('Invalid stream response');
  return rows.map(([id,fields])=>{
    if(typeof id!=='string'||!/^\d+-\d+$/.test(id)||!Array.isArray(fields)||fields.length%2) throw new Error('Invalid stream entry');
    const pairs=[]; for(let i=0;i<fields.length;i+=2) pairs.push([fields[i],fields[i+1]]);
    return {id,pairs};
  });
}
