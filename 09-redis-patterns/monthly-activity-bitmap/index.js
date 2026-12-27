function requireMonth(key, monthLength) {
  if (typeof key !== 'string' || !key.trim() || !Number.isInteger(monthLength) ||
      monthLength < 28 || monthLength > 31) {
    throw new TypeError('Expected a dedicated month key and month length from 28 to 31');
  }
}

/** Mark the selected day, returning true only if it was not already marked. */
export async function markActivityDay(redis, key, day, monthLength) {
  requireMonth(key, monthLength);
  if (!Number.isInteger(day) || day < 1 || day > monthLength) {
    throw new RangeError('Day must fall within the month');
  }
  const previous = await redis.setbit(key, day - 1, 1);
  if (previous !== 0 && previous !== 1) throw new Error('Unexpected SETBIT reply');
  return previous === 0;
}

/** Count only the bit offsets belonging to the month (Redis 7+). */
export async function countActivityDays(redis, key, monthLength) {
  requireMonth(key, monthLength);
  const count = await redis.bitcount(key, 0, monthLength - 1, 'BIT');
  if (!Number.isInteger(count) || count < 0 || count > monthLength) {
    throw new Error('Unexpected BITCOUNT reply');
  }
  return count;
}
