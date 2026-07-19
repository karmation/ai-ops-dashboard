import React, { useState } from "react";
import { Sv, Badge, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";
import { fmtShort } from "../utils/formatters.js";

// ══════════════════════════════════════════════════════════════════
// TASKS VIEW
// ══════════════════════════════════════════════════════════════════

export default function TasksView({ state, setState, toast }) {
  const [filter, setFilter] = useState("all");
  const [dragged, setDragged] = useState(null);

  const tasks = state.tasks || [];
  
  const handleDrop = (e, status) => {
    e.preventDefault();
    if (!dragged) return;
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === dragged ? { ...t, status } : t)
    }));
    setDragged(null);
  };

  const columns = [
    { id: "todo", label: "To Do", color: "slate" },
    { id: "in-progress", label: "In Progress", color: "cyan" },
    { id: "review", label: "In Review", color: "amber" },
    { id: "done", label: "Done", color: "emerald" },
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <SecHead title="Task Board" sub="Kanban board for workspace tasks" action={<button className={B.primary}><Sv path={IC.plus} size={14}/> New Task</button>} />
      
      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 pb-4">
        {columns.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id);
          return (
            <div 
              key={col.id} 
              className={`bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex flex-col`}
              onDragOver={e => e.preventDefault()}
              onDrop={e => handleDrop(e, col.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-sm font-bold text-${col.color}-400 flex items-center gap-2`}>
                  <div className={`w-2 h-2 rounded-full bg-${col.color}-500`} />
                  {col.label}
                </h3>
                <Badge variant={col.color}>{colTasks.length}</Badge>
              </div>
              
              <div className="flex-1 space-y-3 overflow-y-auto min-h-[200px]">
                {colTasks.length === 0 && <div className="h-full flex items-center justify-center text-xs text-slate-600 font-medium border-2 border-dashed border-white/[0.05] rounded-xl">Drop here</div>}
                {colTasks.map(t => (
                  <div 
                    key={t.id} 
                    draggable
                    onDragStart={() => setDragged(t.id)}
                    className="bg-[#0a0f1a] border border-white/[0.08] hover:border-white/[0.15] p-3 rounded-xl cursor-grab active:cursor-grabbing transition-all shadow-lg shadow-black/20"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className={`text-[10px] font-black tracking-wider uppercase ${t.priority === 'high' ? 'text-red-400' : t.priority === 'medium' ? 'text-amber-400' : 'text-slate-500'}`}>{t.priority}</span>
                      {t.due && <span className="text-[10px] text-slate-500 font-medium bg-white/[0.05] px-1.5 py-0.5 rounded">{fmtShort(t.due)}</span>}
                    </div>
                    <p className="text-sm font-semibold text-slate-200 mb-3">{t.title}</p>
                    {t.assignee && (
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                          {t.assignee.charAt(0)}
                        </div>
                        <span className="text-xs text-slate-500">{t.assignee}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
