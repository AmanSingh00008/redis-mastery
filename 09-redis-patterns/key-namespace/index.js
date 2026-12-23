export function cacheKey(namespace, ...parts) {
  const values = [namespace, ...parts];
  if (values.some(value => typeof value !== 'string' || value.length === 0 || value.length > 200)) {
    throw new TypeError('Non-empty string key parts of at most 200 characters are required');
  }
  return values.map(encodeURIComponent).join(':');
}
