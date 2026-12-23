export function createCoalescer() {
  const pending = new Map();
  return async function run(key, load) {
    if (typeof load !== 'function') throw new TypeError('A loader function is required');
    if (!pending.has(key)) {
      const work = Promise.resolve().then(load).finally(() => pending.delete(key));
      pending.set(key, work);
    }
    return pending.get(key);
  };
}
