// ══════════════════════════════════════════════════════════════════
// CACHE MANAGER — Intelligent hybrid caching based on task types
// ══════════════════════════════════════════════════════════════════

import { memoryCache } from "./memoryCache.js";
import { localCache } from "./localCache.js";

// TTL rules (in milliseconds)
const ONE_MINUTE = 60 * 1000;
const ONE_HOUR = 60 * ONE_MINUTE;
const ONE_DAY = 24 * ONE_HOUR;

const TTL_RULES = {
  meeting_summary: ONE_DAY,
  workspace_insights: ONE_HOUR,
  adaptive_ui: 12 * ONE_HOUR,
  command_results: 5 * ONE_MINUTE,
};

// Which cache layer to use based on task
const CACHE_STRATEGIES = {
  meeting_summary: "local",
  workspace_insights: "local",
  adaptive_ui: "local",
  command_results: "memory",
  live_suggestions: "memory",
};

export const cacheManager = {
  _generateKey: (task, workspaceId, promptHash) => {
    return `ai_cache_${workspaceId}_${task}_${promptHash}`;
  },

  // Simple string hash for the prompt
  _hashPrompt: (prompt) => {
    let hash = 0;
    for (let i = 0; i < prompt.length; i++) {
      hash = (hash << 5) - hash + prompt.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(36);
  },

  get: (task, workspaceId, prompt) => {
    const strategy = CACHE_STRATEGIES[task] || "memory";
    const key = cacheManager._generateKey(task, workspaceId, cacheManager._hashPrompt(prompt));
    
    if (strategy === "local") {
      return localCache.get(key) || memoryCache.get(key); // fallback to mem
    } else {
      return memoryCache.get(key);
    }
  },

  set: (task, workspaceId, prompt, response) => {
    const strategy = CACHE_STRATEGIES[task] || "memory";
    const ttl = TTL_RULES[task] || 5 * ONE_MINUTE; // Default 5 mins
    const key = cacheManager._generateKey(task, workspaceId, cacheManager._hashPrompt(prompt));

    if (strategy === "local") {
      localCache.set(key, response, ttl);
      // also set in memory for fast subsequent access
      memoryCache.set(key, response, Math.min(ttl, ONE_HOUR));
    } else {
      memoryCache.set(key, response, ttl);
    }
  },

  invalidateWorkspace: (workspaceId) => {
    // Note: To properly invalidate, we'd iterate over keys. For now, 
    // memoryCache.clear() works for volatile, localCache needs cleanExpired.
    memoryCache.clear();
    localCache.cleanExpired();
  }
};
