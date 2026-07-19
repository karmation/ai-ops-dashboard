import React, { useState } from "react";
import { Sv, Badge, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";
import { fmtShort } from "../utils/formatters.js";

const PRIORITIES = ["high", "medium", "low"];
const PROJECTS   = ["Product", "Engineering", "Design", "Growth", "Marketing", "Operations"];
const ASSIGNEES  = ["Alex Chen", "Sarah Kim", "Marcus Lee", "Jin Park", "Priya Sharma"];

// ── Add Task Modal ────────────────────────────────────────────────
function AddTaskModal({ defaultStatus, onSave, onClose }) {
  const [title,    setTitle]    = useState("");
  const [project,  setProject]  = useState(PROJECTS[0]);
  const [assignee, setAssignee] = useState(ASSIGNEES[0]);
  const [priority, setPriority] = useState("medium");
  const [status,   setStatus]   = useState(defaultStatus || "todo");
  const [due,      setDue]      = useState("");

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md bg-[#0d1525] border border-white/[0.09] rounded-2xl shadow-2xl shadow-black/60"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-sm font-bold text-slate-200">New Task</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <Sv path={IC.x} size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === "Enter" && title.trim() && onSave({ title: title.trim(), project, assignee, priority, status, due: due || null, source: "manual", createdAt: new Date().toISOString(), tags: [] })}
            placeholder="Task title..."
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Project</p>
              <select value={project} onChange={e => setProject(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50">
                {PROJECTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Assignee</p>
              <select value={assignee} onChange={e => setAssignee(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50">
                {ASSIGNEES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Priority</p>
              <div className="flex gap-1">
                {PRIORITIES.map(p => (
                  <button key={p} onClick={() => setPriority(p)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all capitalize ${priority === p
                      ? p === "high" ? "bg-red-500/15 text-red-400 border-red-500/30"
                        : p === "medium" ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        : "bg-slate-500/15 text-slate-400 border-slate-500/30"
                      : "bg-white/[0.02] text-slate-600 border-white/[0.06] hover:text-slate-300"}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Status</p>
              <select value={status} onChange={e => setStatus(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50">
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Due Date (optional)</p>
            <input type="date" value={due} onChange={e => setDue(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50" />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07]">
          <button onClick={onClose} className={B.secondary}>Cancel</button>
          <button
            onClick={() => {
              if (!title.trim()) return;
              onSave({ title: title.trim(), project, assignee, priority, status, due: due || null, source: "manual", createdAt: new Date().toISOString(), tags: [] });
            }}
            className={B.primary}
            disabled={!title.trim()}
          >
            <Sv path={IC.plus} size={14} /> Create Task
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Tasks View ────────────────────────────────────────────────────
export default function TasksView({ state, setState, toast }) {
  const [dragged,   setDragged]   = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [colAdd,    setColAdd]    = useState(null); // which column triggered quick-add

  const tasks = state.tasks || [];

  // Normalize status: seedData uses "in_progress", board uses "in_progress"
  const COLUMNS = [
    { id: "todo",        label: "To Do",       color: "slate"   },
    { id: "in_progress", label: "In Progress", color: "cyan"    },
    { id: "review",      label: "In Review",   color: "amber"   },
    { id: "done",        label: "Done",        color: "emerald" },
  ];

  const handleDrop = (e, status) => {
    e.preventDefault();
    if (!dragged) return;
    setState(prev => ({ ...prev, tasks: prev.tasks.map(t => t.id === dragged ? { ...t, status } : t) }));
    setDragged(null);
  };

  const handleAdd = (data) => {
    const newTask = { id: `t_${Date.now()}`, ...data };
    setState(prev => ({ ...prev, tasks: [newTask, ...(prev.tasks || [])] }));
    toast(`Task "${data.title}" created`, "success");
    setShowModal(false);
    setColAdd(null);
  };

  const handleDelete = (id) => {
    const task = tasks.find(t => t.id === id);
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id),
      taskHistory: [...(prev.taskHistory || []), { ...task, archivedAt: new Date().toISOString(), completedAt: new Date().toISOString(), archivedFrom: "tasks" }],
    }));
    toast("Task moved to history", "info");
  };

  const totalPending = tasks.filter(t => t.status !== "done").length;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <SecHead
        title="Task Board"
        sub={`${totalPending} pending · ${tasks.filter(t => t.status === "done").length} done`}
        action={
          <button onClick={() => setShowModal(true)} className={B.primary}>
            <Sv path={IC.plus} size={14} /> New Task
          </button>
        }
      />

      {/* Kanban Grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 pb-4">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.id);
          const colColor = { slate: "text-slate-400", cyan: "text-cyan-400", amber: "text-amber-400", emerald: "text-emerald-400" }[col.color];
          const dotColor = { slate: "bg-slate-500", cyan: "bg-cyan-500", amber: "bg-amber-500", emerald: "bg-emerald-500" }[col.color];

          return (
            <div
              key={col.id}
              className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex flex-col min-h-[300px]"
              onDragOver={e => e.preventDefault()}
              onDrop={e => handleDrop(e, col.id)}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-sm font-bold ${colColor} flex items-center gap-2`}>
                  <div className={`w-2 h-2 rounded-full ${dotColor}`} />
                  {col.label}
                </h3>
                <div className="flex items-center gap-1.5">
                  <Badge variant={col.color}>{colTasks.length}</Badge>
                  <button
                    onClick={() => { setColAdd(col.id); setShowModal(true); }}
                    className="w-5 h-5 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center justify-center text-slate-500 hover:text-slate-300 transition-colors"
                    title={`Add task to ${col.label}`}
                  >
                    <Sv path={IC.plus} size={10} />
                  </button>
                </div>
              </div>

              {/* Task Cards */}
              <div className="flex-1 space-y-3 overflow-y-auto">
                {colTasks.length === 0 && (
                  <div
                    className="h-24 flex items-center justify-center text-xs text-slate-700 font-medium border-2 border-dashed border-white/[0.04] rounded-xl cursor-pointer hover:border-white/[0.08] hover:text-slate-500 transition-all"
                    onClick={() => { setColAdd(col.id); setShowModal(true); }}
                  >
                    + Drop or click to add
                  </div>
                )}
                {colTasks.map(t => (
                  <div
                    key={t.id}
                    draggable
                    onDragStart={() => setDragged(t.id)}
                    onDragEnd={() => setDragged(null)}
                    className={`bg-[#0a0f1a] border hover:border-white/[0.2] p-3 rounded-xl cursor-grab active:cursor-grabbing transition-all shadow-lg shadow-black/20 group ${dragged === t.id ? "opacity-50 border-cyan-500/40" : "border-white/[0.08]"}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className={`text-[10px] font-black tracking-wider uppercase ${t.priority === "high" ? "text-red-400" : t.priority === "medium" ? "text-amber-400" : "text-slate-500"}`}>
                        {t.priority}
                      </span>
                      <div className="flex items-center gap-1">
                        {t.due && <span className="text-[10px] text-slate-500 font-medium bg-white/[0.05] px-1.5 py-0.5 rounded">{fmtShort(t.due)}</span>}
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-700 hover:text-red-400 p-0.5"
                        >
                          <Sv path={IC.trash} size={11} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-slate-200 mb-2 leading-snug">{t.title}</p>
                    {t.project && (
                      <span className="text-[10px] text-cyan-600 font-semibold">{t.project}</span>
                    )}
                    {t.assignee && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-[10px] font-bold text-cyan-400 flex items-center justify-center border border-cyan-500/30 flex-shrink-0">
                          {t.assignee.charAt(0)}
                        </div>
                        <span className="text-xs text-slate-500 truncate">{t.assignee}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {showModal && (
        <AddTaskModal
          defaultStatus={colAdd || "todo"}
          onSave={handleAdd}
          onClose={() => { setShowModal(false); setColAdd(null); }}
        />
      )}
    </div>
  );
}
