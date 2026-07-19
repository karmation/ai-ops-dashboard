// ══════════════════════════════════════════════════════════════════
// AI SAFETY LAYER — JSON validation, structure sanitization, fallbacks
// ══════════════════════════════════════════════════════════════════

export const safeJsonParse = (jsonString, fallback = {}) => {
  if (!jsonString) return fallback;
  
  try {
    // Attempt standard parse first
    return JSON.parse(jsonString);
  } catch (err) {
    // Try to extract JSON from markdown blocks (e.g. ```json ... ```)
    const match = jsonString.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1].trim());
      } catch (e) {
        console.warn("[AI Safety] Failed to parse markdown JSON block", e);
      }
    }

    // Try finding first { and last }
    const firstBrace = jsonString.indexOf("{");
    const lastBrace = jsonString.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      try {
        const extracted = jsonString.substring(firstBrace, lastBrace + 1);
        return JSON.parse(extracted);
      } catch (e) {
        console.warn("[AI Safety] Failed to parse bounded JSON block", e);
      }
    }
    
    // Total failure
    console.warn("[AI Safety] Returning fallback. Failed to parse AI output:", jsonString);
    return fallback;
  }
};

export const sanitizeOutput = (text) => {
  if (!text) return "";
  // Strip null bytes, invalid control characters, etc.
  return text.replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, "").trim();
};
