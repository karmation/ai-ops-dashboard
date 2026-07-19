// ══════════════════════════════════════════════════════════════════
// IN-MEMORY CACHE — Volatile storage for ultra-fast session caching
// ══════════════════════════════════════════════════════════════════

const memCache = new Map();

export const memoryCache = {
  get: (key) => {
    const entry = memCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      memCache.delete(key);
      return null;
    }
    return entry.value;
  },

  set: (key, value, ttlMs) => {
    memCache.set(key, {
      value,
      expiry: Date.now() + ttlMs,
    });
  },

  delete: (key) => memCache.delete(key),

  clear: () => memCache.clear(),
};
