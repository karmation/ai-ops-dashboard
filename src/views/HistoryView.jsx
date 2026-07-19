import React, { useState, useMemo } from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";
import { fmtDate } from "../utils/formatters.js";

const PRIORITY_COLORS = { high: "text-red-400 bg-red-500/10 border-red-500/20", medium: "text-amber-400 bg-amber-500/10 border-amber-500/20", low: "text-slate-400 bg-slate-500/10 border-slate-500/20" };

export default function HistoryView({ state, setState, toast }) {
  const history = state.taskHistory || [];
  const [search, setSearch] = useState("");
  const [proj, setProj] = useState("");
  const [sortBy, setSortBy] = useState("date");

  const projects = useMemo(() => [...new Set(history.map(t => t.project).filter(Boolean))], [history]);

  const filtered = useMemo(() => {
    let h = [...history];
    if (search) h = h.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || (t.project || "").toLowerCase().includes(search.toLowerCase()));
    if (proj) h = h.filter(t => t.project === proj);
    if (sortBy === "date") h.sort((a,b) => new Date(b.completedAt || b.archivedAt) - new Date(a.completedAt || a.archivedAt));
    else if (sortBy === "project") h.sort((a,b) => (a.project||"").localeCompare(b.project||""));
    else if (sortBy === "priority") { const ord = {high:0,medium:1,low:2}; h.sort((a,b) => (ord[a.priority]||2) - (ord[b.priority]||2)); }
    return h;
  }, [history, search, proj, sortBy]);

  const handleRestore = (task) => {
    setState(prev => ({
      ...prev,
      tasks: [...(prev.tasks || []), { ...task, id: `t_${Date.now()}`, status: "todo", createdAt: new Date().toISOString(), restoredFrom: "history" }],
      taskHistory: (prev.taskHistory || []).filter(t => t.id !== task.id),
    }));
    toast(`"${task.title}" restored to Task Board`, "success");
  };

  const handleDelete = (id) => {
    setState(prev => ({ ...prev, taskHistory: (prev.taskHistory || []).filter(t => t.id !== id) }));
    toast("Record permanently deleted", "info");
  };

  const handleClearAll = () => {
    setState(prev => ({ ...prev, taskHistory: [] }));
    toast("History cleared", "info");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SecHead title="Task History" sub={`${history.length} completed and archived tasks`}
        action={history.length > 0 && <button onClick={handleClearAll} className={B.danger + " text-xs"}><Sv path={IC.trash} size={13} /> Clear All</button>} />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className={`flex-1 flex items-center gap-2 ${G} rounded-xl px-3 py-2.5`}>
          <Sv path={IC.search} size={14} cls="text-slate-500 flex-shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search history..." className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none" />
          {search && <button onClick={() => setSearch("")}><Sv path={IC.x} size={12} cls="text-slate-600 hover:text-slate-400" /></button>}
        </div>
        {projects.length > 0 && (
          <select value={proj} onChange={e => setProj(e.target.value)} className={`${G} rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none cursor-pointer`}>
            <option value="">All Projects</option>
            {projects.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        )}
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className={`${G} rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none cursor-pointer`}>
          <option value="date">Sort: Date</option>
          <option value="project">Sort: Project</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>

      {/* Stats */}
      {history.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label:"Total Archived", val: history.length, color:"slate" },
            { label:"High Priority Done", val: history.filter(t => t.priority === "high").length, color:"red" },
            { label:"AI-Generated", val: history.filter(t => t.source === "ai").length, color:"cyan" },
          ].map(s => (
            <div key={s.label} className={`${CB} text-center p-4`}>
              <p className={`text-2xl font-black mb-1 ${s.color === "cyan" ? "text-cyan-400" : s.color === "red" ? "text-red-400" : "text-slate-300"}`}>{s.val}</p>
              <p className="text-[10px] text-slate-500 font-semibold">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <Empty icon="history" title="No history yet" sub={search || proj ? "Try different filters." : "Completed tasks will appear here."} />
      ) : (
        <div className="space-y-2">
          {filtered.map(t => (
            <div key={t.id} className={`${CB} flex items-center gap-4 group hover:border-white/[0.12] transition-all`}>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <Sv path={IC.check} size={14} cls="text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-400 line-through decoration-slate-600 truncate">{t.title}</p>
                <div className="flex flex-wrap gap-2 mt-1 text-[10px] font-semibold text-slate-600 items-center">
                  {t.project && <span className="text-cyan-600">{t.project}</span>}
                  {t.assignee && <span>→ {t.assignee}</span>}
                  <span>{fmtDate(t.completedAt || t.archivedAt)}</span>
                  {t.source === "ai" && <span className="text-violet-500">✦ AI</span>}
                </div>
              </div>
              {t.priority && (
                <span className={`text-[10px] font-black border rounded-full px-2 py-0.5 hidden sm:block ${PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low}`}>{t.priority}</span>
              )}
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleRestore(t)} className={B.ghost + " text-xs text-cyan-400 hover:text-cyan-300 flex-shrink-0"}>
                  <Sv path={IC.restore} size={13} /> Restore
                </button>
                <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400 transition-colors">
                  <Sv path={IC.trash} size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
