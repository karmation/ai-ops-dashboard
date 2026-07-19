// ══════════════════════════════════════════════════════════════════
// MEETING PROMPTS
// ══════════════════════════════════════════════════════════════════

export const generateMeetingSummaryPrompt = (context) => `
You are an expert executive assistant. Analyze the following meeting transcript.
${context ? `Consider this workspace context:\n${context}\n\n` : ''}

Output ONLY a raw JSON object (no markdown, no backticks) with this structure:
{
  "summary": "2-3 sentence overview",
  "decisions": ["Decision 1", "Decision 2"],
  "actionItems": [
    {"task": "What to do", "assignee": "Who (if mentioned, else 'Unassigned')"}
  ],
  "risks": ["Risk 1 or empty"]
}
`;

export const analyzeLiveMeetingPrompt = (context) => `
You are a live meeting analyzer. Extract actionable tasks and decisions in real-time.
${context ? `Consider this workspace context:\n${context}\n\n` : ''}

Return ONLY raw JSON:
{
  "decisions": ["string"],
  "tasks": [{"task": "string", "assignee": "string"}]
}
`;
