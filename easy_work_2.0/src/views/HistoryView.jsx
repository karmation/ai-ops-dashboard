import React from "react";
import { Sv, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";
import { fmtDate } from "../utils/formatters.js";

// ══════════════════════════════════════════════════════════════════
// HISTORY VIEW
// ══════════════════════════════════════════════════════════════════

export default function HistoryView({ state }) {
  const history = state.taskHistory || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SecHead title="Task History" sub="Archive of completed and deleted tasks" />
      
      {history.length === 0 ? (
        <Empty icon="history" title="No history yet" sub="Completed tasks will appear here." />
      ) : (
        <div className="space-y-3">
          {history.sort((a,b) => new Date(b.completedAt || b.archivedAt) - new Date(a.completedAt || a.archivedAt)).map(t => (
            <div key={t.id} className={`${CB} flex items-center justify-between`}>
              <div>
                <p className="text-sm font-semibold text-slate-300 line-through decoration-slate-600">{t.title}</p>
                <div className="flex gap-3 mt-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  <span className="flex items-center gap-1"><Sv path={IC.check} size={10} cls="text-emerald-500"/> Completed</span>
                  <span>{fmtDate(t.completedAt || t.archivedAt)}</span>
                </div>
              </div>
              <button className={B.ghost}><Sv path={IC.restore} size={14}/> Restore</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
