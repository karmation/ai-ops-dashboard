// ══════════════════════════════════════════════════════════════════
// NIM PROVIDER — NVIDIA Inference Microservices integration
// ══════════════════════════════════════════════════════════════════

import { LS_NIM_API_KEY } from "../../utils/constants.js";

const DEFAULT_BASE_URL = "https://integrate.api.nvidia.com/v1";

export const nimProvider = async ({ prompt, systemPrompt, model, temperature, signal }) => {
  // Read key from localStorage (set via UI) or fallback to env
  const apiKey = localStorage.getItem(LS_NIM_API_KEY) || import.meta.env.VITE_NIM_API_KEY;
  const baseUrl = import.meta.env.VITE_NIM_BASE_URL || DEFAULT_BASE_URL;

  if (!apiKey) {
    throw new Error("NVIDIA NIM API key is missing.");
  }

  const messages = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: prompt });

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    signal, // AbortController support
    body: JSON.stringify({
      model: model || "meta/llama-3.1-70b-instruct",
      messages,
      temperature: temperature ?? 0.7,
      max_tokens: 1024,
      stream: false // Streaming is handled via streamingParser in future
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`NIM Error ${response.status}: ${err?.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return {
    content: data.choices?.[0]?.message?.content || "",
    tokens: data.usage?.total_tokens || 0,
  };
};
