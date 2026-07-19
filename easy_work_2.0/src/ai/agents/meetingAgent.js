// ══════════════════════════════════════════════════════════════════
// MEETING AGENT — Domain-specific AI wrapper for meeting tasks
// ══════════════════════════════════════════════════════════════════

import { runAI } from "../aiService.js";
import { generateMeetingSummaryPrompt } from "../prompts/meetingPrompts.js";
import useAIMemory from "../../store/useAIMemory.js";

export const meetingAgent = {
  summarize: async (transcript, workspaceId, userId, signal) => {
    // 1. Get workspace context
    const context = useAIMemory.getState().getMemory(workspaceId);
    
    // 2. Build domain-specific prompt
    const systemPrompt = generateMeetingSummaryPrompt(context);

    // 3. Execute via centralized aiService
    const result = await runAI({
      task: "meeting_summary",
      prompt: transcript,
      systemPrompt,
      workspaceId,
      userId,
      signal,
      parseJson: true // Enforce JSON parsing and safety layer
    });

    return result;
  }
};
