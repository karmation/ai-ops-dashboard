// ══════════════════════════════════════════════════════════════════
// AI USAGE TRACKER — Telemetry, token estimates, latency, caching
// ══════════════════════════════════════════════════════════════════

import { storage } from "../../services/storage.js";

// Keep a local log array for the session
const sessionLogs = [];

export const aiUsageTracker = {
  logRequest: ({ provider, model, task, latencyMs, tokens, success, isCacheHit, error, workspaceId, userId }) => {
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      timestamp: new Date().toISOString(),
      provider,
      model,
      task,
      latencyMs,
      tokens: tokens || 0, // Estimated or actual
      success,
      isCacheHit: !!isCacheHit,
      error: error || null,
      workspaceId,
      userId,
    };
    
    sessionLogs.push(entry);
    
    // In debug mode, log to console
    if (localStorage.getItem("aiops_ai_debug") === "true") {
      console.log(`[AI Tracker] ${success ? "✅" : "❌"} [${provider}:${model}] Task: ${task} | Latency: ${latencyMs}ms | Cache: ${!!isCacheHit}`, entry);
    }
    
    // Save to persistent storage for future admin analytics
    const existing = storage.get("aiops_usage_logs", []);
    // Keep last 1000 logs to prevent unbounded growth
    const updated = [entry, ...existing].slice(0, 1000);
    storage.set("aiops_usage_logs", updated);
  },

  getStats: () => {
    const logs = storage.get("aiops_usage_logs", []);
    const totalRequests = logs.length;
    const failures = logs.filter(l => !l.success).length;
    const cacheHits = logs.filter(l => l.isCacheHit).length;
    const totalTokens = logs.reduce((acc, l) => acc + (l.tokens || 0), 0);
    
    return {
      totalRequests,
      failures,
      cacheHits,
      totalTokens,
      successRate: totalRequests ? ((totalRequests - failures) / totalRequests) * 100 : 100,
      cacheHitRate: totalRequests ? (cacheHits / totalRequests) * 100 : 0
    };
  }
};
