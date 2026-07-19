// ══════════════════════════════════════════════════════════════════
// CLAUDE PROVIDER — Anthropic API integration (Fallback provider)
// ══════════════════════════════════════════════════════════════════

import { LS_API_KEY, API_URL, CLAUDE } from "../../utils/constants.js";

export const claudeProvider = async ({ prompt, systemPrompt, model, temperature, signal }) => {
  const apiKey = localStorage.getItem(LS_API_KEY) || import.meta.env.VITE_ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error("Anthropic API key is missing.");
  }

  const headers = {
    "Content-Type": "application/json",
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true",
    "x-api-key": apiKey,
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers,
    signal, // AbortController support
    body: JSON.stringify({
      model: model || CLAUDE,
      max_tokens: 1024,
      system: systemPrompt || undefined,
      messages: [{ role: "user", content: prompt }],
      temperature: temperature ?? 0.7,
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`Claude Error ${response.status}: ${err?.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return {
    content: data.content?.[0]?.text || "",
    tokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
  };
};
