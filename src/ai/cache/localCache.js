// ══════════════════════════════════════════════════════════════════
// LOCAL CACHE — Persistent localStorage for AI responses
// ══════════════════════════════════════════════════════════════════

import { storage } from "../../services/storage.js";

const CACHE_KEY = "aiops_local_cache";

export const localCache = {
  get: (key) => {
    const fullCache = storage.get(CACHE_KEY, {});
    const entry = fullCache[key];
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      localCache.delete(key);
      return null;
    }
    return entry.value;
  },

  set: (key, value, ttlMs) => {
    const fullCache = storage.get(CACHE_KEY, {});
    fullCache[key] = {
      value,
      expiry: Date.now() + ttlMs,
    };
    storage.set(CACHE_KEY, fullCache);
  },

  delete: (key) => {
    const fullCache = storage.get(CACHE_KEY, {});
    delete fullCache[key];
    storage.set(CACHE_KEY, fullCache);
  },

  clear: () => {
    storage.set(CACHE_KEY, {});
  },
  
  cleanExpired: () => {
    const fullCache = storage.get(CACHE_KEY, {});
    const now = Date.now();
    let changed = false;
    for (const key in fullCache) {
      if (fullCache[key].expiry < now) {
        delete fullCache[key];
        changed = true;
      }
    }
    if (changed) storage.set(CACHE_KEY, fullCache);
  }
};
