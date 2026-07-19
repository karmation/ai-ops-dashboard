// ══════════════════════════════════════════════════════════════════
// MODEL ROUTER — Intelligent task-based routing to NIM models
// ══════════════════════════════════════════════════════════════════

export const ROUTING_RULES = {
  meeting_summary: "meta/llama-3.1-70b-instruct",
  ui_adaptation: "mistralai/mistral-small-24b-instruct-2501", // Or standard mistral-small
  command_palette: "meta/llama-3.1-8b-instruct",
  engineering_analysis: "deepseek-ai/deepseek-coder-33b-instruct",
  workspace_memory: "mistralai/mixtral-8x22b-instruct-v0.1",
};

export const modelRouter = {
  routeTask: (taskType) => {
    // If we have a specific route, use it. Otherwise use the default enterprise model.
    return ROUTING_RULES[taskType] || "meta/llama-3.1-70b-instruct";
  },
  
  getProviderPriority: () => {
    // Defines the failover chain
    return ["nim", "claude", "openai"];
  }
};
