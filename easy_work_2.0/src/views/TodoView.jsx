import React, { useState } from "react";
import { Sv, Badge, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

// ══════════════════════════════════════════════════════════════════
// TODO VIEW
// ══════════════════════════════════════════════════════════════════

export default function TodoView({ state, setState, toast }) {
  const [tab, setTab] = useState("personal");
  const [newTodo, setNewTodo] = useState("");

  const todos = state.todos?.[tab] || [];

  const handleToggle = (id) => {
    setState(prev => ({
      ...prev,
      todos: {
        ...prev.todos,
        [tab]: prev.todos[tab].map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      }
    }));
  };

  const handleAdd = () => {
    if (!newTodo.trim()) return;
    setState(prev => ({
      ...prev,
      todos: {
        ...prev.todos,
        [tab]: [...(prev.todos[tab] || []), { id: `td_${Date.now()}`, text: newTodo.trim(), completed: false }]
      }
    }));
    setNewTodo("");
    toast("To-do added", "success");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SecHead title="To-Do Lists" sub="Manage personal and assigned micro-tasks" />
      
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab("personal")} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${tab === "personal" ? "bg-violet-500/20 text-violet-400 border border-violet-500/30" : "bg-white/[0.03] text-slate-400 hover:text-slate-200"}`}>Personal</button>
        <button onClick={() => setTab("assigned")} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${tab === "assigned" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "bg-white/[0.03] text-slate-400 hover:text-slate-200"}`}>Assigned to me</button>
      </div>

      <div className={CB}>
        <div className="flex gap-2 mb-6">
          <input 
            value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            placeholder="Add a new to-do..."
            className="flex-1 bg-white/[0.02] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
          />
          <button onClick={handleAdd} className={B.primary}><Sv path={IC.plus} size={16}/></button>
        </div>

        {todos.length === 0 ? (
          <Empty icon="todo" title="All caught up" sub={`No ${tab} to-dos remaining.`} />
        ) : (
          <div className="space-y-2">
            {todos.sort((a,b) => a.completed - b.completed).map(t => (
              <div key={t.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${t.completed ? "bg-white/[0.01] border-transparent opacity-50" : "bg-white/[0.03] border-white/[0.06] hover:border-white/[0.1]"}`}>
                <button onClick={() => handleToggle(t.id)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${t.completed ? "border-emerald-500 bg-emerald-500/20" : "border-slate-600 hover:border-cyan-500"}`}>
                  {t.completed && <Sv path={IC.check} size={10} cls="text-emerald-400" />}
                </button>
                <span className={`text-sm font-medium ${t.completed ? "text-slate-500 line-through" : "text-slate-200"}`}>{t.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
