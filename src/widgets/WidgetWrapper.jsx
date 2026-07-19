import React from "react";
import { Sv } from "../components/index.jsx";
import { IC, G } from "../utils/designTokens.js";

// ══════════════════════════════════════════════════════════════════
// WIDGET WRAPPER — Draggable, resizable widget container
// ══════════════════════════════════════════════════════════════════

export default function WidgetWrapper({ id, title, icon, editMode, onHide, children, accentColor = "cyan" }) {
  const colors = {
    cyan:    { bg: "bg-cyan-500/10",    text: "text-cyan-400",    border: "border-cyan-500/20"    },
    violet:  { bg: "bg-violet-500/10",  text: "text-violet-400",  border: "border-violet-500/20"  },
    amber:   { bg: "bg-amber-500/10",   text: "text-amber-400",   border: "border-amber-500/20"   },
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
  };
  const c = colors[accentColor] || colors.cyan;

  return (
    <div className={`h-full flex flex-col ${G} rounded-xl overflow-hidden transition-all duration-200
      ${editMode ? "border-cyan-500/20 shadow-lg shadow-cyan-500/5" : ""}`}>

      {/* Drag Handle (visible in edit mode) */}
      {editMode && (
        <div className={`widget-drag-handle flex items-center justify-between px-3 py-2
          bg-gradient-to-r from-cyan-500/[0.07] to-transparent border-b border-cyan-500/15
          cursor-grab active:cursor-grabbing select-none`}>
          <div className="flex items-center gap-2">
            <Sv path={IC.drag} size={13} cls="text-cyan-500/60" />
            <span className="text-[10px] font-bold text-cyan-500/60 uppercase tracking-wider">{title}</span>
          </div>
          <button
            onClick={() => onHide?.(id)}
            className="text-slate-600 hover:text-red-400 transition-colors p-0.5 rounded"
            title="Hide widget"
          >
            <Sv path={IC.x} size={10} />
          </button>
        </div>
      )}

      {/* Widget Content */}
      <div className="flex-1 overflow-auto p-5 min-h-0">
        {children}
      </div>
    </div>
  );
}
