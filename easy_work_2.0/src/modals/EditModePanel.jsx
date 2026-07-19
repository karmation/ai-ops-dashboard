import React from "react";
import { Sv } from "../components/index.jsx";
import { IC, G, B } from "../utils/designTokens.js";
import useLayoutStore from "../store/useLayoutStore.js";
import { PROFESSION_LAYOUTS } from "../store/useLayoutStore.js";

// ══════════════════════════════════════════════════════════════════
// EDIT MODE PANEL — Widget palette + layout controls
// ══════════════════════════════════════════════════════════════════

const WIDGET_LABELS = {
  stats:    { label: "Overview Stats",    icon: "dashboard" },
  schedule: { label: "Today's Schedule",  icon: "calendar" },
  priority: { label: "Priority Tasks",    icon: "tasks" },
  notes:    { label: "Recent Notes",      icon: "notes" },
};

export default function EditModePanel({ wsId, userId, profession, onClose, onResetLayout }) {
  const layoutStore = useLayoutStore();
  const hiddenWidgets = layoutStore.getHiddenWidgets(wsId, userId);
  const allWidgets = layoutStore.WIDGET_REGISTRY;

  return (
    <div className="fixed bottom-20 right-6 z-[90] w-72 bg-[#080d1a]/98 border border-white/[0.1] rounded-2xl shadow-2xl shadow-black/80 backdrop-blur-2xl overflow-hidden"
      style={{ filter: "drop-shadow(0 16px 48px rgba(0,0,0,0.7))" }}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-gradient-to-r from-cyan-500/[0.06] to-transparent">
        <div className="flex items-center gap-2">
          <Sv path={IC.grid} size={13} cls="text-cyan-400" />
          <span className="text-xs font-bold text-cyan-400">Widget Manager</span>
        </div>
        <button onClick={onClose} className="text-slate-600 hover:text-slate-400 transition-colors"><Sv path={IC.x} size={13} /></button>
      </div>

      <div className="p-4 space-y-4">
        {/* Widget toggles */}
        <div>
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-wider mb-2">Visible Widgets</p>
          <div className="space-y-1.5">
            {allWidgets.map(id => {
              const info = WIDGET_LABELS[id] || { label: id, icon: "star" };
              const isHidden = hiddenWidgets.includes(id);
              return (
                <div key={id} className={`rounded-lg transition-all border ${isHidden ? "border-transparent" : "border-white/[0.07] bg-white/[0.02]"}`}>
                  <button onClick={() => layoutStore.toggleWidget(wsId, userId, id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-t-lg transition-all text-left
                      ${isHidden ? "opacity-40 hover:opacity-80" : ""}`}>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors
                      ${isHidden ? "border-white/20" : "border-cyan-500 bg-cyan-500/20"}`}>
                      {!isHidden && <Sv path={IC.check} size={9} cls="text-cyan-400" />}
                    </div>
                    <Sv path={IC[info.icon]} size={13} cls={isHidden ? "text-slate-600" : "text-slate-400"} />
                    <span className={`text-xs font-medium flex-1 ${isHidden ? "text-slate-600" : "text-slate-300"}`}>{info.label}</span>
                  </button>
                  
                  {/* Size controls */}
                  {!isHidden && (
                    <div className="flex gap-1 px-3 pb-2 pt-1 border-t border-white/[0.03] ml-8">
                      <span className="text-[9px] text-slate-500 uppercase font-bold mr-2 self-center tracking-wider">Size</span>
                      {[
                        { label: "S", w: 4 },
                        { label: "M", w: 6 },
                        { label: "L", w: 12 }
                      ].map(sz => (
                        <button
                          key={sz.label}
                          onClick={() => layoutStore.setWidgetSize(wsId, userId, id, { w: sz.w })}
                          className="w-6 h-6 rounded bg-white/[0.04] hover:bg-cyan-500/20 hover:text-cyan-400 border border-white/[0.06] hover:border-cyan-500/40 text-[10px] font-bold text-slate-400 transition-all flex items-center justify-center"
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Profession presets */}
        {profession && PROFESSION_LAYOUTS[profession] && (
          <div>
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-wider mb-2">AI Layout Presets</p>
            <div className="p-3 rounded-xl bg-violet-500/[0.06] border border-violet-500/20">
              <p className="text-xs text-violet-400 font-bold mb-1">{PROFESSION_LAYOUTS[profession].label}</p>
              <p className="text-[11px] text-slate-500 mb-2">{PROFESSION_LAYOUTS[profession].description}</p>
              <button onClick={() => layoutStore.applyProfessionLayout(wsId, userId, profession)}
                className="w-full text-xs text-violet-400 hover:text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 rounded-lg py-1.5 font-bold transition-all">
                Apply AI Layout
              </button>
            </div>
          </div>
        )}

        {/* Reset */}
        <button onClick={() => { onResetLayout(); onClose(); }}
          className="w-full text-xs text-slate-500 hover:text-slate-300 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] rounded-lg py-2 font-bold transition-all flex items-center justify-center gap-1.5">
          <Sv path={IC.restore} size={12} />Reset to Default Layout
        </button>
      </div>
    </div>
  );
}
