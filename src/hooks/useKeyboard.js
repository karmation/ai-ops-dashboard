// ══════════════════════════════════════════════════════════════════
// KEYBOARD HOOK — Global keyboard shortcut system
// ══════════════════════════════════════════════════════════════════

import { useEffect } from "react";

export function useKeyboard(shortcuts) {
  useEffect(() => {
    const handler = (e) => {
      const isMac   = navigator.platform.toUpperCase().includes("MAC");
      const cmdKey  = isMac ? e.metaKey : e.ctrlKey;

      shortcuts.forEach(({ key, cmd, shift, action }) => {
        if (key.toLowerCase() !== e.key.toLowerCase()) return;
        if (cmd !== undefined && cmdKey !== cmd) return;
        if (shift !== undefined && e.shiftKey !== shift) return;
        e.preventDefault();
        action(e);
      });
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcuts]);
}
