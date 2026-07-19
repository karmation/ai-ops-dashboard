// ══════════════════════════════════════════════════════════════════
// USE AI STREAM — React hook for abortable AI stream state
// ══════════════════════════════════════════════════════════════════

import { useState, useRef, useCallback } from "react";

export function useAIStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [error, setError] = useState(null);
  
  const abortControllerRef = useRef(null);

  const startStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    setIsStreaming(true);
    setStreamText("");
    setError(null);
    return abortControllerRef.current.signal;
  }, []);

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const handlePartial = useCallback((token) => {
    setStreamText(prev => prev + token);
  }, []);

  const finishStream = useCallback(() => {
    setIsStreaming(false);
    abortControllerRef.current = null;
  }, []);

  const handleStreamError = useCallback((err) => {
    if (err.name === "AbortError" || err.message === "AbortError") {
      console.log("[useAIStream] Stream aborted by user");
    } else {
      setError(err);
      console.error("[useAIStream] Stream Error:", err);
    }
    setIsStreaming(false);
    abortControllerRef.current = null;
  }, []);

  return {
    isStreaming,
    streamText,
    error,
    startStream,
    stopStream,
    handlePartial,
    finishStream,
    handleStreamError
  };
}
