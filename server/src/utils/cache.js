const store = new Map();
let hits = 0;
let misses = 0;

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) {
    misses += 1;
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    misses += 1;
    return null;
  }
  hits += 1;
  return entry.value;
}

export function setCached(key, value, ttlMs = 15000) {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs
  });
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export function getCacheStats() {
  const total = hits + misses;
  return {
    entries: store.size,
    hits,
    misses,
    hitRatePercent: total > 0 ? Math.round((hits / total) * 100) : 0
  };
}
