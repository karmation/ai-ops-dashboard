import React, { useState } from "react";
import { Sv, Badge, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

const PRIORITY_COLORS = { high:"text-red-400 bg-red-500/10 border-red-500/20", medium:"text-amber-400 bg-amber-500/10 border-amber-500/20", low:"text-slate-400 bg-slate-500/10 border-slate-500/20" };
const TAGS_COLORS = { fundraising:"text-pink-400 bg-pink-500/10 border-pink-500/20", product:"text-cyan-400 bg-cyan-500/10 border-cyan-500/20", design:"text-emerald-400 bg-emerald-500/10 border-emerald-500/20", engineering:"text-violet-400 bg-violet-500/10 border-violet-500/20", legal:"text-amber-400 bg-amber-500/10 border-amber-500/20", growth:"text-cyan-400 bg-cyan-500/10 border-cyan-500/20" };

export default function TodoView({ state, setState, toast }) {
  const [tab, setTab]       = useState("personal");
  const [newTodo, setNewTodo] = useState("");
  const [filter, setFilter]  = useState("all");

  const todos = state.todos?.[tab] || [];

  const filtered = todos.filter(t => filter === "all" || (filter === "open" && !t.completed) || (filter === "done" && t.completed));

  const handleToggle = (id) => {
    setState(prev => ({
      ...prev,
      todos: {
        ...prev.todos,
        [tab]: (prev.todos?.[tab] || []).map(t =>
          t.id === id ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : null } : t
        )
      }
    }));
  };

  const handleAdd = () => {
    if (!newTodo.trim()) return;
    setState(prev => ({
      ...prev,
      todos: {
        ...prev.todos,
        [tab]: [
          ...(prev.todos?.[tab] || []),
          { id: `td_${Date.now()}`, title: newTodo.trim(), text: newTodo.trim(), completed: false, priority: "medium", createdAt: new Date().toISOString(), tags: [] }
        ]
      }
    }));
    setNewTodo("");
    toast("To-do added", "success");
  };

  const handleDelete = (id) => {
    setState(prev => ({
      ...prev,
      todos: { ...prev.todos, [tab]: (prev.todos?.[tab] || []).filter(t => t.id !== id) }
    }));
    toast("To-do removed", "info");
  };

  const openCount  = todos.filter(t => !t.completed).length;
  const doneCount  = todos.filter(t =>  t.completed).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SecHead title="To-Do Lists" sub="Manage personal and assigned micro-tasks" />

      {/* Tab + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          <button onClick={() => setTab("personal")} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${tab === "personal" ? "bg-violet-500/20 text-violet-400 border border-violet-500/30" : "bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-white/[0.07]"}`}>Personal</button>
          <button onClick={() => setTab("assigned")} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${tab === "assigned" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-white/[0.07]"}`}>Assigned to me</button>
        </div>
        <div className="flex gap-2">
          {["all","open","done"].map(f => <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${filter === f ? "bg-white/[0.07] text-slate-200" : "text-slate-500 hover:text-slate-300"}`}>{f}</button>)}
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/[0.06]">
          <span className="w-2 h-2 rounded-full bg-amber-400" /><span className="text-xs text-slate-400">{openCount} open</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/[0.06]">
          <span className="w-2 h-2 rounded-full bg-emerald-400" /><span className="text-xs text-slate-400">{doneCount} done</span>
        </div>
      </div>

      <div className={CB}>
        {/* Add Input */}
        <div className="flex gap-2 mb-6">
          <input value={newTodo} onChange={e => setNewTodo(e.target.value)} onKeyDown={e => e.key === "Enter" && handleAdd()} placeholder="Add a new to-do... (Enter to add)"
            className="flex-1 bg-white/[0.02] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <button onClick={handleAdd} className={B.primary}><Sv path={IC.plus} size={16} /></button>
        </div>

        {filtered.length === 0 ? (
          <Empty icon="todo" title="All caught up!" sub={`No ${filter === "all" ? "" : filter + " "}${tab} to-dos.`} />
        ) : (
          <div className="space-y-2">
            {filtered.sort((a,b) => { if (a.completed !== b.completed) return a.completed ? 1 : -1; const ord={high:0,medium:1,low:2}; return (ord[a.priority]||1)-(ord[b.priority]||1); }).map(t => (
              <div key={t.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all group ${t.completed ? "bg-white/[0.01] border-transparent opacity-50" : "bg-white/[0.03] border-white/[0.06] hover:border-white/[0.1]"}`}>
                <button onClick={() => handleToggle(t.id)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${t.completed ? "border-emerald-500 bg-emerald-500/20" : "border-slate-600 hover:border-cyan-500"}`}>
                  {t.completed && <Sv path={IC.check} size={10} cls="text-emerald-400" />}
                </button>
                <div className="flex-1 min-w-0">
                  <span className={`text-sm font-medium ${t.completed ? "text-slate-500 line-through" : "text-slate-200"}`}>{t.title || t.text}</span>
                  {t.desc && <p className="text-[10px] text-slate-600 mt-0.5 truncate">{t.desc}</p>}
                  {t.assignee && <p className="text-[10px] text-cyan-600 mt-0.5">→ {t.assignee}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {(t.tags || []).slice(0,1).map(tag => <span key={tag} className={`text-[10px] font-bold border rounded-full px-2 py-0.5 ${TAGS_COLORS[tag] || "text-slate-400 bg-slate-500/10 border-slate-500/20"}`}>#{tag}</span>)}
                  {t.priority && <span className={`text-[10px] font-black border rounded-full px-2 py-0.5 hidden sm:inline ${PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low}`}>{t.priority}</span>}
                  <button onClick={() => handleDelete(t.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-700 hover:text-red-400 p-1"><Sv path={IC.trash} size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
