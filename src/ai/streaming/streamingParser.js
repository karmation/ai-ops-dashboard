// ══════════════════════════════════════════════════════════════════
// STREAMING PARSER — Token-by-token ReadableStream processing
// ══════════════════════════════════════════════════════════════════

export async function* parseStreamingResponse(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      
      // Keep the last partial line in the buffer
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(":")) continue; // ignore comments/empty
        
        if (trimmed === "data: [DONE]") return;

        if (trimmed.startsWith("data: ")) {
          const jsonStr = trimmed.slice(6);
          try {
            const data = JSON.parse(jsonStr);
            const content = data.choices?.[0]?.delta?.content;
            if (content) {
              yield content; // Emit tokens one by one
            }
          } catch (err) {
            console.warn("[StreamingParser] Failed to parse SSE line", jsonStr);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
