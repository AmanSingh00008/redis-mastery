/** Transfer one member without a separate remove-and-add race. */
export async function transferMember(redis, source, target, member) {
  if (typeof source !== 'string' || !source.trim() ||
      typeof target !== 'string' || !target.trim() || source === target ||
      typeof member !== 'string') {
    throw new TypeError('Distinct source and target keys and a string member are required');
  }
  const moved = await redis.smove(source, target, member);
  if (moved !== 0 && moved !== 1) throw new Error('Unexpected SMOVE reply');
  return moved === 1;
}
