export async function incrementCounter(redis, key, field, amount = 1) {
  if (typeof field !== 'string' || !field || field.length > 80) throw new TypeError('Invalid field');
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new RangeError('Amount must be a positive safe integer');
  return redis.hincrby(key, field, amount);
}

export async function readCounter(redis, key, field) {
  const raw = await redis.hget(key, field);
  if (raw === null) return 0;
  if (typeof raw !== 'string' || !/^-?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) throw new TypeError('Invalid integer counter');
  return Number(raw);
}
