import React, { useState } from "react";
import { Sv, Badge, Spin, Empty, SecHead } from "../components/index.jsx";
import { IC, G, CB, B } from "../utils/designTokens.js";
import { runAI } from "../ai/aiService.js";
import useAIMemory from "../store/useAIMemory.js";
import { uid } from "../utils/formatters.js";

// ══════════════════════════════════════════════════════════════════
// AI HUB VIEW — Intelligence Center with Memory, Insights, Risk
// ══════════════════════════════════════════════════════════════════

export default function AIHubView({ state, setState, toast, currentWsId }) {
  const [tab, setTab] = useState("memory");
  const [briefLoad, setBriefLoad] = useState(false);
  const [brief, setBrief] = useState("");
  const [newDecision, setNewDecision] = useState("");
  const [newBlocker, setNewBlocker] = useState("");
  const [newPriority, setNewPriority] = useState("");

  const memory = useAIMemory();
  const wsMemory = memory.getMemory(currentWsId);

  const generateBrief = async () => {
    setBriefLoad(true); setBrief("");
    try {
      const completedTasks = (state.taskHistory || []).filter(t => {
        const days = Math.floor((Date.now() - new Date(t.archivedAt || t.completedAt)) / 86400000);
        return days <= 7;
      }).length;
      const meetings = (state.meetings || []).filter(m => m.status === "completed").length;
      const openTasks = (state.tasks || []).filter(t => t.status !== "done").length;
      const highPri = (state.tasks || []).filter(t => t.priority === "high" && t.status !== "done").length;
      const decisions = wsMemory.decisions.slice(0, 3).map(d => d.text).join(", ");
      const blockers = wsMemory.blockers.filter(b => !b.resolved).slice(0, 3).map(b => b.text).join(", ");

      const r = await runAI({
        task: "workspace_memory", // Maps to mixtral model as per routing
        systemPrompt: "You are an executive AI assistant. Write a concise weekly workspace brief in plain English.",
        prompt: `Generate a 4-5 paragraph executive brief for this workspace:\n- Completed tasks this week: ${completedTasks}\n- Meetings held: ${meetings}\n- Open tasks: ${openTasks} (${highPri} high priority)\n- Key decisions: ${decisions || "None logged"}\n- Active blockers: ${blockers || "None logged"}\n- Team size: ${(state.team || []).length}\nMake it actionable and forward-looking.`,
        workspaceId: currentWsId,
        userId: "default_user",
        parseJson: false
      });
      setBrief(r);
    } catch { setBrief("Could not generate brief. Check your AI Settings in User Panel."); }
    setBriefLoad(false);
  };

  const TABS = [
    { id: "memory", label: "AI Memory", icon: "memory" },
    { id: "insights", label: "Team Insights", icon: "analytics" },
    { id: "risk", label: "Risk Analysis", icon: "risk" },
    { id: "brief", label: "Weekly Brief", icon: "sparkle" },
  ];

  const overdueCount = (state.tasks || []).filter(t => t.status !== "done" && t.due && new Date(t.due) < new Date()).length;
  const highPriCount = (state.tasks || []).filter(t => t.priority === "high" && t.status !== "done").length;
  const burnout = state.personalAnalytics?.burnoutScore || 0;

  return (
    <div className="space-y-5">
      <SecHead title="AI Intelligence Center" sub="Memory, insights, risk analysis, and workspace intelligence" action={<Badge variant="violet"><Sv path={IC.sparkle} size={11} />AI Hub</Badge>} />

      {/* Tabs */}
      <div className={`flex gap-1 ${G} rounded-xl p-1 w-fit`}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${tab === t.id ? "bg-violet-500/20 text-violet-400" : "text-slate-500 hover:text-slate-300"}`}>
            <Sv path={IC[t.icon]} size={12} />{t.label}
          </button>
        ))}
      </div>

      {/* MEMORY TAB */}
      {tab === "memory" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Decisions */}
          <div className={CB}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2"><Sv path={IC.check} size={14} cls="text-emerald-400" />Key Decisions</h3>
              <Badge variant="emerald">{wsMemory.decisions.length}</Badge>
            </div>
            <div className="flex gap-2 mb-3">
              <input className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none" placeholder="Log a decision…" value={newDecision} onChange={e => setNewDecision(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && newDecision.trim()) { memory.addDecision(currentWsId, newDecision.trim()); setNewDecision(""); toast("Decision logged ✦", "ai"); } }} />
              <button onClick={() => { if (newDecision.trim()) { memory.addDecision(currentWsId, newDecision.trim()); setNewDecision(""); toast("Decision logged ✦", "ai"); } }} className={B.primary}><Sv path={IC.plus} size={13} /></button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {wsMemory.decisions.length === 0 && <p className="text-xs text-slate-600 text-center py-4">No decisions logged yet</p>}
              {wsMemory.decisions.map(d => (
                <div key={d.id} className="flex gap-2 p-2.5 rounded-lg bg-emerald-500/[0.04] border border-emerald-500/15 text-xs text-slate-400">
                  <Sv path={IC.check} size={11} cls="text-emerald-400 flex-shrink-0 mt-0.5" />{d.text}
                </div>
              ))}
            </div>
          </div>

          {/* Blockers */}
          <div className={CB}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2"><Sv path={IC.alert} size={14} cls="text-red-400" />Active Blockers</h3>
              <Badge variant="red">{wsMemory.blockers.filter(b => !b.resolved).length}</Badge>
            </div>
            <div className="flex gap-2 mb-3">
              <input className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none" placeholder="Log a blocker…" value={newBlocker} onChange={e => setNewBlocker(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && newBlocker.trim()) { memory.addBlocker(currentWsId, newBlocker.trim()); setNewBlocker(""); toast("Blocker logged", "info"); } }} />
              <button onClick={() => { if (newBlocker.trim()) { memory.addBlocker(currentWsId, newBlocker.trim()); setNewBlocker(""); toast("Blocker logged", "info"); } }} className={B.danger}><Sv path={IC.plus} size={13} /></button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {wsMemory.blockers.filter(b => !b.resolved).length === 0 && <p className="text-xs text-slate-600 text-center py-4">No active blockers 🎉</p>}
              {wsMemory.blockers.filter(b => !b.resolved).map(b => (
                <div key={b.id} className="flex gap-2 p-2.5 rounded-lg bg-red-500/[0.04] border border-red-500/15 text-xs text-slate-400 group">
                  <Sv path={IC.alert} size={11} cls="text-red-400 flex-shrink-0 mt-0.5" />
                  <span className="flex-1">{b.text}</span>
                  <button onClick={() => memory.resolveBlocker(currentWsId, b.id)} className="opacity-0 group-hover:opacity-100 text-emerald-400 hover:text-emerald-300 transition-all text-[10px] font-bold">Resolve</button>
                </div>
              ))}
            </div>
          </div>

          {/* Priorities */}
          <div className={CB}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2"><Sv path={IC.star} size={14} cls="text-amber-400" />Workspace Priorities</h3>
              <Badge variant="amber">{wsMemory.priorities.length}</Badge>
            </div>
            <div className="flex gap-2 mb-3">
              <input className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none" placeholder="Add a priority…" value={newPriority} onChange={e => setNewPriority(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && newPriority.trim()) { memory.addPriority(currentWsId, newPriority.trim()); setNewPriority(""); toast("Priority added ✦", "ai"); } }} />
              <button onClick={() => { if (newPriority.trim()) { memory.addPriority(currentWsId, newPriority.trim()); setNewPriority(""); toast("Priority added ✦", "ai"); } }} className={B.secondary}><Sv path={IC.plus} size={13} /></button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {wsMemory.priorities.map((p, i) => (
                <div key={p.id} className="flex gap-2 p-2.5 rounded-lg bg-amber-500/[0.04] border border-amber-500/15 text-xs text-slate-400">
                  <span className="text-amber-400 font-black">{i + 1}.</span>{p.text}
                </div>
              ))}
            </div>
          </div>

          {/* Recurring Topics */}
          <div className={CB}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2"><Sv path={IC.trend} size={14} cls="text-cyan-400" />Recurring Topics</h3>
            </div>
            {wsMemory.recurringTopics.length === 0
              ? <p className="text-xs text-slate-600 text-center py-4">Topics auto-detected from meeting transcripts</p>
              : <div className="flex flex-wrap gap-2">{wsMemory.recurringTopics.map(t => <span key={t.id} className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full px-3 py-1 text-xs font-semibold">{t.text} <span className="opacity-60">×{t.count}</span></span>)}</div>
            }
            {wsMemory.lastUpdated && <p className="text-[10px] text-slate-700 mt-3">Last updated: {new Date(wsMemory.lastUpdated).toLocaleDateString()}</p>}
          </div>
        </div>
      )}

      {/* INSIGHTS TAB */}
      {tab === "insights" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { l: "Active Tasks",    v: (state.tasks || []).filter(t => t.status !== "done").length, c: "amber", ic: "tasks" },
              { l: "High Priority",   v: highPriCount, c: "red", ic: "alert" },
              { l: "Meetings Done",   v: (state.meetings || []).filter(m => m.status === "completed").length, c: "cyan", ic: "meetings" },
              { l: "Automations On",  v: (state.automations || []).filter(a => a.active).length, c: "violet", ic: "automation" },
            ].map((k, i) => (
              <div key={i} className={`${CB} p-4`}>
                <div className={`w-8 h-8 rounded-xl bg-${k.c}-500/10 text-${k.c}-400 flex items-center justify-center mb-3`}><Sv path={IC[k.ic]} size={14} /></div>
                <div className="text-2xl font-black text-slate-100 mb-0.5">{k.v}</div>
                <div className="text-xs text-slate-500">{k.l}</div>
              </div>
            ))}
          </div>
          <div className={CB}>
            <h3 className="font-bold text-slate-200 text-sm mb-4">Team Productivity</h3>
            <div className="space-y-3">
              {(state.team || []).map(m => (
                <div key={m.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-[10px] font-black text-cyan-400">{m.avatar}</div>
                  <span className="text-sm text-slate-300 w-32 truncate">{m.name}</span>
                  <div className="flex-1 bg-white/[0.05] rounded-full h-1.5">
                    <div className="bg-gradient-to-r from-cyan-500 to-violet-500 h-1.5 rounded-full" style={{ width: `${m.productivity || 75}%` }} />
                  </div>
                  <span className="text-xs text-slate-500 w-10 text-right">{m.productivity || 75}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RISK TAB */}
      {tab === "risk" && (
        <div className="space-y-4">
          {[
            { title: "Overdue Tasks", count: overdueCount, severity: overdueCount > 3 ? "high" : overdueCount > 0 ? "medium" : "low", items: (state.tasks || []).filter(t => t.status !== "done" && t.due && new Date(t.due) < new Date()).map(t => `${t.title} (${new Date(t.due).toLocaleDateString(undefined, {month:'short', day:'numeric'})})`) },
            { title: "High Priority Backlog", count: highPriCount, severity: highPriCount > 5 ? "high" : highPriCount > 2 ? "medium" : "low", items: (state.tasks || []).filter(t => t.priority === "high" && t.status !== "done").map(t => t.title) },
            { title: "Active Blockers", count: wsMemory.blockers.filter(b => !b.resolved).length, severity: wsMemory.blockers.filter(b => !b.resolved).length > 2 ? "high" : wsMemory.blockers.filter(b => !b.resolved).length > 0 ? "medium" : "low", items: wsMemory.blockers.filter(b => !b.resolved).map(b => b.text) },
            { title: "Burnout Risk", count: burnout, severity: burnout > 60 ? "high" : burnout > 30 ? "medium" : "low", items: burnout > 30 ? ["Meeting load is high", "Consider blocking focus time"] : ["Team health looks good"] },
          ].map(risk => {
            const clr = risk.severity === "high" ? "red" : risk.severity === "medium" ? "amber" : "emerald";
            return (
              <div key={risk.title} className={`${CB} border-${clr}-500/20`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-3 h-3 rounded-full bg-${clr}-500 shadow-[0_0_8px_currentColor]`} />
                  <h3 className="font-bold text-slate-200 text-sm">{risk.title}</h3>
                  <Badge variant={clr}>{risk.severity}</Badge>
                  <span className="text-xs text-slate-600">{risk.count} items</span>
                </div>
                {risk.items.length > 0 ? (
                  <ul className="space-y-1.5">
                    {risk.items.slice(0, 4).map((item, i) => (
                      <li key={i} className="flex gap-2 text-xs text-slate-400">
                        <Sv path={IC.chevR} size={10} cls={`text-${clr}-400 flex-shrink-0 mt-0.5`} />{item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="py-2 flex items-center gap-2 text-xs text-slate-600">
                    <Sv path={IC.check} size={12} cls="text-emerald-500/50" /> No risks detected in this category.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* WEEKLY BRIEF TAB */}
      {tab === "brief" && (
        <div className={CB}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-200 text-sm">AI Weekly Brief</h3>
              <p className="text-xs text-slate-500 mt-0.5">Executive workspace summary generated by AI</p>
            </div>
            <button onClick={generateBrief} className={B.primary} disabled={briefLoad}>
              {briefLoad ? <><Spin size={13} />Generating…</> : <><Sv path={IC.sparkle} size={13} />Generate Brief</>}
            </button>
          </div>
          {brief
            ? <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-6 shadow-inner"><p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{brief}</p></div>
            : <div className="py-8"><Empty icon="sparkle" title="No Brief Yet" sub="Click Generate Brief to get an AI-written executive summary of your workspace." action={<button onClick={generateBrief} className={B.primary}><Sv path={IC.sparkle} size={13} />Generate Brief</button>} /></div>
          }
        </div>
      )}
    </div>
  );
}
