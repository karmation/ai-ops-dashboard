// ══════════════════════════════════════════════════════════════════
// UI & COMMAND PROMPTS
// ══════════════════════════════════════════════════════════════════

export const adaptUIPrompt = (context) => `
You are an intelligent workspace orchestrator.
Based on the following workspace context and recent activity:
${context}

Recommend an ideal widget layout for the dashboard.
Widgets available: ["stats", "schedule", "priority", "notes"]
Return ONLY raw JSON with an array of layout objects:
[
  { "i": "widget_id", "x": 0, "y": 0, "w": 4, "h": 4 }
]
`;

export const commandPalettePrompt = (context) => `
You are a fast command router. The user typed a command.
Map it to one of these actions: "navigate", "create_task", "start_meeting", "analyze", "unknown".
Return ONLY raw JSON:
{
  "action": "string",
  "payload": "extracted data or route"
}
`;
