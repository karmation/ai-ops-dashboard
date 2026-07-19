// ══════════════════════════════════════════════════════════════════
// AI SERVICE — Unified execution layer with resilience & failover
// ══════════════════════════════════════════════════════════════════

import { nimProvider } from "./providers/nimProvider.js";
import { claudeProvider } from "./providers/claudeProvider.js";
import { modelRouter } from "./router/modelRouter.js";
import { cacheManager } from "./cache/cacheManager.js";
import { aiUsageTracker } from "./analytics/aiUsageTracker.js";
import { safeJsonParse } from "./utils/safetyLayer.js";

// Helper for exponential backoff delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const runAI = async ({
  task,
  prompt,
  systemPrompt,
  model: requestedModel,
  workspaceId,
  userId,
  temperature = 0.7,
  retries = 2,
  signal,
  parseJson = false
}) => {
  const startTime = Date.now();
  
  // 1. Check Cache
  const cachedResponse = cacheManager.get(task, workspaceId, prompt);
  if (cachedResponse) {
    aiUsageTracker.logRequest({
      provider: "cache",
      model: "cached",
      task,
      latencyMs: Date.now() - startTime,
      tokens: 0,
      success: true,
      isCacheHit: true,
      workspaceId,
      userId
    });
    return parseJson ? safeJsonParse(cachedResponse) : cachedResponse;
  }

  // 2. Routing
  const targetModel = requestedModel || modelRouter.routeTask(task);
  const providers = modelRouter.getProviderPriority(); // ["nim", "claude"]

  let lastError = null;

  // 3. Execution with Failover
  for (const providerKey of providers) {
    let attempt = 0;
    while (attempt <= retries) {
      if (signal?.aborted) throw new Error("AbortError");

      try {
        const providerFunc = providerKey === "nim" ? nimProvider : claudeProvider; // expand for openai later
        
        const response = await providerFunc({
          prompt,
          systemPrompt,
          model: targetModel,
          temperature,
          signal
        });

        const finalOutput = parseJson ? safeJsonParse(response.content) : response.content;

        // 4. Update Cache
        if (!parseJson || Object.keys(finalOutput).length > 0) {
           cacheManager.set(task, workspaceId, prompt, response.content);
        }

        // 5. Track Analytics
        aiUsageTracker.logRequest({
          provider: providerKey,
          model: targetModel,
          task,
          latencyMs: Date.now() - startTime,
          tokens: response.tokens,
          success: true,
          isCacheHit: false,
          workspaceId,
          userId
        });

        return finalOutput;

      } catch (err) {
        lastError = err;
        attempt++;
        
        // If aborted or missing key, don't retry
        if (err.message === "AbortError" || err.name === "AbortError" || err.message.toLowerCase().includes("missing") || err.message.includes("401")) {
          throw err;
        }

        if (attempt <= retries) {
          console.warn(`[AI Service] ${providerKey} failed (Attempt ${attempt}). Retrying in ${attempt * 1000}ms...`, err);
          await delay(attempt * 1000); // Exponential backoff: 1s, 2s, etc.
        }
      }
    }
    
    // If we exhausted retries for this provider, we loop to the next provider (Failover)
    console.error(`[AI Service] Provider ${providerKey} exhausted. Failing over...`);
  }

  // 6. Graceful Degradation / Total Failure
  aiUsageTracker.logRequest({
    provider: "all",
    model: targetModel,
    task,
    latencyMs: Date.now() - startTime,
    success: false,
    error: lastError?.message,
    workspaceId,
    userId
  });

  console.error("[AI Service] All AI providers failed.", lastError);
  
  if (parseJson) {
    return safeJsonParse("{}"); // Empty safe object
  }
  
  throw new Error(`AI Execution failed after failovers: ${lastError?.message}`);
};
