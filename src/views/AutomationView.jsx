import React, { useState } from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";

const TRIGGERS = ["After meeting ends","1 day before deadline","After transcript saved","Every Friday 5pm","Every Monday 9am","When task overdue","When task created","Manual trigger"];
const ACTIONS  = ["Generate summary → Email team","Send in-app + email reminder","Extract tasks → Add to board","Generate report → Email me","Post in Slack channel","Create calendar event","Notify assigned member","Run AI analysis"];

function WorkflowModal({ workflow, onSave, onClose }) {
  const [name,    setName]    = useState(workflow?.name    || workflow?.title    || "");
  const [trigger, setTrigger] = useState(workflow?.trigger || TRIGGERS[0]);
  const [action,  setAction]  = useState(workflow?.action  || ACTIONS[0]);
  const [desc,    setDesc]    = useState(workflow?.description || "");
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg bg-[#0d1525] border border-white/[0.09] rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-sm font-bold text-slate-200">{workflow ? "Configure Workflow" : "New Workflow"}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300"><Sv path={IC.x} size={16} /></button>
        </div>
        <div className="p-6 space-y-4">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Workflow name..." className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm font-bold text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description (optional)..." rows={2} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none" />
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-2"><Sv path={IC.zap} size={11} cls="text-amber-400" /> Trigger</p>
            <select value={trigger} onChange={e => setTrigger(e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50">
              {TRIGGERS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex items-center justify-center gap-3 text-slate-600">
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-xs font-bold">THEN</span>
            <div className="flex-1 h-px bg-white/[0.06]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-2"><Sv path={IC.automation} size={11} cls="text-violet-400" /> Action</p>
            <select value={action} onChange={e => setAction(e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50">
              {ACTIONS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07]">
          <button onClick={onClose} className={B.secondary}>Cancel</button>
          <button onClick={() => { if (name.trim()) { onSave({ name: name.trim(), title: name.trim(), trigger, action, description: desc }); onClose(); } }} className={B.primary} disabled={!name.trim()}><Sv path={IC.check} size={14} /> {workflow ? "Save Changes" : "Create Workflow"}</button>
        </div>
      </div>
    </div>
  );
}

export default function AutomationView({ state, setState, toast }) {
  const automations = state.automations || [];
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("all");

  const filtered = automations.filter(a => filter === "all" || (filter === "active" && a.active) || (filter === "paused" && !a.active));
  const activeCount = automations.filter(a => a.active).length;
  const totalRuns = automations.reduce((s, a) => s + (a.runs || 0), 0);

  const handleCreate = (data) => {
    const newA = { id: `a_${Date.now()}`, ...data, active: true, runs: 0 };
    setState(p => ({ ...p, automations: [newA, ...(p.automations || [])] }));
    toast("Workflow created", "success");
  };

  const handleEdit = (id, data) => {
    setState(p => ({ ...p, automations: (p.automations || []).map(a => a.id === id ? { ...a, ...data } : a) }));
    toast("Workflow updated", "success");
  };

  const handleToggle = (id) => {
    setState(p => ({ ...p, automations: (p.automations || []).map(a => a.id === id ? { ...a, active: !a.active } : a) }));
  };

  const handleDelete = (id) => {
    setState(p => ({ ...p, automations: (p.automations || []).filter(a => a.id !== id) }));
    toast("Workflow removed", "info");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Workflows & Automation" sub="Manage triggers, actions, and integrations"
        action={<button onClick={() => setModal("new")} className={B.primary}><Sv path={IC.plus} size={14} /> New Workflow</button>} />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        {[{label:"Total Workflows",val:automations.length,icon:"automation",color:"violet"},{label:"Active",val:activeCount,icon:"zap",color:"emerald"},{label:"Total Runs",val:totalRuns,icon:"trend",color:"cyan"}].map(s => (
          <div key={s.label} className={`${CB} flex items-center gap-3`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${s.color === "violet" ? "text-violet-400 bg-violet-500/10 border-violet-500/20" : s.color === "emerald" ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-cyan-400 bg-cyan-500/10 border-cyan-500/20"}`}>
              <Sv path={IC[s.icon] || IC.zap} size={15} />
            </div>
            <div><p className="text-xl font-black text-slate-100">{s.val}</p><p className="text-[10px] text-slate-500 font-semibold">{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {["all","active","paused"].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all capitalize ${filter === f ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/25" : "bg-white/[0.03] text-slate-500 border border-white/[0.07] hover:text-slate-300"}`}>{f}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty icon="automation" title="No Automations" sub="Create your first workflow to save time."
          action={<button onClick={() => setModal("new")} className={B.primary}><Sv path={IC.plus} size={14} /> Create Workflow</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(a => (
            <div key={a.id} className={`${CB} flex flex-col group hover:border-white/[0.12] transition-all`}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center border border-violet-500/20 flex-shrink-0">
                  <Sv path={IC.zap} size={16} />
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={a.active ? "emerald" : "slate"}>{a.active ? "Active" : "Paused"}</Badge>
                  <button onClick={() => setModal(a)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-white/[0.05] text-slate-600 hover:text-slate-300"><Sv path={IC.settings} size={13} /></button>
                  <button onClick={() => handleDelete(a.id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400"><Sv path={IC.trash} size={13} /></button>
                </div>
              </div>
              <h3 className="font-bold text-slate-200 mb-1">{a.name || a.title}</h3>
              <p className="text-xs text-slate-500 mb-3 flex-1">{a.description}</p>
              {/* Trigger → Action */}
              <div className="space-y-2 mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <Sv path={IC.zap} size={11} cls="text-amber-400 flex-shrink-0" />
                  <span className="text-[11px] text-slate-400">{a.trigger}</span>
                </div>
                <div className="w-px h-3 bg-white/[0.06] ml-[5px]" />
                <div className="flex items-center gap-2">
                  <Sv path={IC.automation} size={11} cls="text-violet-400 flex-shrink-0" />
                  <span className="text-[11px] text-slate-400">{a.action}</span>
                </div>
              </div>
              <div className="pt-3 border-t border-white/[0.05] flex justify-between items-center">
                <span className="text-xs text-slate-600 font-semibold">{a.runs || 0} runs</span>
                <button onClick={() => handleToggle(a.id)} className={a.active ? B.ghost + " text-xs text-amber-400 hover:text-amber-300" : B.ghost + " text-xs text-emerald-400 hover:text-emerald-300"}>
                  {a.active ? "Pause" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <WorkflowModal workflow={modal === "new" ? null : modal} onSave={data => modal === "new" ? handleCreate(data) : handleEdit(modal.id, data)} onClose={() => setModal(null)} />}
    </div>
  );
}
