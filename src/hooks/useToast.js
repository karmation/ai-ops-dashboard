// ══════════════════════════════════════════════════════════════════
// TOAST HOOK — Simple toast notification system
// ══════════════════════════════════════════════════════════════════

import { useState, useCallback } from "react";
import { uid } from "../utils/formatters.js";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((msg, type = "info") => {
    const id = uid();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 2800);
  }, []);

  return { toasts, toast };
}
