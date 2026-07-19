import React, { useState } from "react";
import { Sv, SecHead, Badge } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

const WEEK = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

function Ring({ value, max = 100, color = "cyan", size = 96 }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, value / max);
  const dash = pct * circ;
  const gradMap = { cyan:"text-cyan-500 drop-shadow-[0_0_12px_rgba(34,211,238,0.5)]", violet:"text-violet-500 drop-shadow-[0_0_12px_rgba(167,139,250,0.5)]", pink:"text-pink-500 drop-shadow-[0_0_12px_rgba(236,72,153,0.6)]", amber:"text-amber-500 drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]", emerald:"text-emerald-500 drop-shadow-[0_0_12px_rgba(52,211,153,0.5)]" };
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size/2} cy={size/2} r={r} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/[0.04]" />
      <circle cx={size/2} cy={size/2} r={r} stroke="currentColor" strokeWidth="8" fill="transparent"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" className={gradMap[color]} />
    </svg>
  );
}

function RingCard({ value, max = 100, label, sub, badge, badgeVariant, color, icon }) {
  return (
    <div className={`${CB} flex items-center gap-6 p-6`}>
      <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
        <Ring value={value} max={max} color={color} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-black text-slate-100">{value}{max !== 100 ? "" : "%"}</span>
        </div>
      </div>
      <div>
        <h3 className="font-bold text-slate-200 mb-1 flex items-center gap-2"><Sv path={IC[icon] || IC.star} size={14} cls={`text-${color}-400`} />{label}</h3>
        <p className="text-xs text-slate-400 leading-relaxed mb-3">{sub}</p>
        <Badge variant={badgeVariant}>{badge}</Badge>
      </div>
    </div>
  );
}

function HeatBar({ label, val, max, color = "cyan" }) {
  const pct = max > 0 ? Math.min(100, (val / max) * 100) : 0;
  const grad = { cyan:"from-cyan-500 to-cyan-400", violet:"from-violet-500 to-violet-400", amber:"from-amber-500 to-amber-400", pink:"from-pink-500 to-pink-400", emerald:"from-emerald-500 to-emerald-400" };
  return (
    <div className="flex items-center gap-3">
      <span className="w-8 text-xs font-bold text-slate-500">{label}</span>
      <div className="flex-1 h-3 bg-white/[0.03] rounded-full overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${grad[color]} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-xs font-bold text-right" style={{ color: color === "cyan" ? "#22d3ee" : color === "violet" ? "#a78bfa" : color === "amber" ? "#fbbf24" : color === "pink" ? "#f472b6" : "#34d399" }}>{val}{color === "cyan" || color === "violet" ? "h" : ""}</span>
    </div>
  );
}

export default function PersonalView({ state }) {
  const [tab, setTab] = useState("overview");
  const p = state.personalAnalytics || {};
  const tasks = state.tasks || [];
  const todos = state.todos || {};

  const wb  = Math.max(0, Math.min(100, p.wellbeingScore  || 85));
  const bo  = Math.max(0, Math.min(100, p.burnoutScore    || 12));
  const mef = Math.max(0, Math.min(100, p.meetingEffectiveness || 74));
  const peak = p.peakHours || "10:00 AM – 1:00 PM";

  const weeklyTasks = p.weeklyTasksDone   || [3,5,2,7,4,1,0];
  const weeklyMtg   = p.weeklyMeetingHours|| [2.5,4,1.5,5,3,0.5,0];
  const weeklyFocus = p.weeklyFocusHours  || [5,3,6,2,4,2,1];

  const myTasks    = tasks.filter(t => t.status !== "done").length;
  const doneTasks  = tasks.filter(t => t.status === "done").length;
  const myTodos    = (todos.personal || []).filter(t => !t.completed).length;

  const TABS = [{id:"overview",label:"Overview"},{id:"focus",label:"Focus & Time"},{id:"tasks",label:"My Tasks"}];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="My Analytics" sub="Personal performance, wellbeing, and focus metrics" />

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${tab === t.id ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/25" : "bg-white/[0.03] text-slate-500 border border-white/[0.07] hover:text-slate-300"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <RingCard value={wb} color="pink" icon="heart" label="Wellbeing Score" sub="Based on meeting load, task volume, and completion velocity." badge={wb >= 80 ? "Excellent Condition" : wb >= 60 ? "Moderate — Watch load" : "High Stress — Take a break"} badgeVariant={wb >= 80 ? "pink" : wb >= 60 ? "amber" : "red"} />
            <RingCard value={bo} color="amber" icon="alert" label="Burnout Risk" sub="Meeting fatigue and task overload indicators." badge={bo <= 20 ? "Healthy Limits" : bo <= 40 ? "Moderate Risk" : "High Risk — Redistribute"} badgeVariant={bo <= 20 ? "amber" : bo <= 40 ? "amber" : "red"} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[{label:"Active Tasks",val:myTasks,color:"cyan",icon:"tasks"},{label:"Completed",val:doneTasks,color:"emerald",icon:"check"},{label:"Open To-Dos",val:myTodos,color:"violet",icon:"todo"},{label:"Peak Hours",val:peak,color:"amber",icon:"clock",isStr:true}].map(s => (
              <div key={s.label} className={`${CB} text-center p-4`}>
                <p className={`${s.isStr ? "text-base" : "text-2xl"} font-black mb-1 ${s.color === "cyan" ? "text-cyan-400" : s.color === "emerald" ? "text-emerald-400" : s.color === "violet" ? "text-violet-400" : "text-amber-400"}`}>{s.val}</p>
                <p className="text-[10px] text-slate-500 font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
          <div className={`${CB} p-6`}>
            <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2"><Sv path={IC.trend} size={14} cls="text-cyan-400" /> Meeting Effectiveness</h3>
            <div className="flex items-center gap-6">
              <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                <Ring value={mef} color="cyan" size={80} />
                <div className="absolute inset-0 flex items-center justify-center"><span className="text-lg font-black text-slate-100">{mef}%</span></div>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-300 mb-1">Your meetings are <span className="text-cyan-400">{mef >= 80 ? "highly effective" : mef >= 60 ? "moderately effective" : "low impact"}</span></p>
                <p className="text-xs text-slate-500">Based on action item follow-through, transcript quality, and meeting frequency.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Focus Tab */}
      {tab === "focus" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={`${CB} p-6`}>
            <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2"><Sv path={IC.clock} size={14} cls="text-cyan-400" /> Focus Time (This Week)</h3>
            <div className="space-y-3">{WEEK.map((d,i) => <HeatBar key={d} label={d} val={weeklyFocus[i]||0} max={Math.max(...weeklyFocus,1)} color="cyan" />)}</div>
            <p className="text-xs text-slate-600 mt-4">Weekly total: {weeklyFocus.reduce((s,v)=>s+v,0).toFixed(1)}h</p>
          </div>
          <div className={`${CB} p-6`}>
            <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2"><Sv path={IC.meetings} size={14} cls="text-violet-400" /> Meeting Load (This Week)</h3>
            <div className="space-y-3">{WEEK.map((d,i) => <HeatBar key={d} label={d} val={weeklyMtg[i]||0} max={Math.max(...weeklyMtg,1)} color="violet" />)}</div>
            <p className="text-xs text-slate-600 mt-4">Weekly total: {weeklyMtg.reduce((s,v)=>s+v,0).toFixed(1)}h in meetings</p>
          </div>
          <div className={`${CB} lg:col-span-2 p-6`}>
            <h3 className="font-bold text-slate-200 mb-4 flex items-center gap-2"><Sv path={IC.tasks} size={14} cls="text-emerald-400" /> Daily Tasks Done</h3>
            <div className="space-y-3">{WEEK.map((d,i) => <HeatBar key={d} label={d} val={weeklyTasks[i]||0} max={Math.max(...weeklyTasks,1)} color="emerald" />)}</div>
            <p className="text-xs text-slate-600 mt-4">Weekly total: {weeklyTasks.reduce((s,v)=>s+v,0)} tasks completed · Peak: <span className="text-amber-400">{peak}</span></p>
          </div>
        </div>
      )}

      {/* My Tasks Tab */}
      {tab === "tasks" && (
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className={`${CB} text-center py-12`}><p className="text-slate-500">No tasks assigned to you yet.</p></div>
          ) : (
            <>
              {["in_progress","todo","review","done"].map(status => {
                const grouped = tasks.filter(t => t.status === status);
                if (!grouped.length) return null;
                const labels = { in_progress:"In Progress", todo:"To Do", review:"In Review", done:"Done" };
                const colors = { in_progress:"text-cyan-400", todo:"text-amber-400", review:"text-violet-400", done:"text-emerald-400" };
                return (
                  <div key={status}>
                    <p className={`text-xs font-black mb-2 uppercase tracking-wider ${colors[status]}`}>{labels[status]} ({grouped.length})</p>
                    <div className="space-y-2">
                      {grouped.map(t => (
                        <div key={t.id} className={`${CB} flex items-center justify-between`}>
                          <div>
                            <p className="text-sm font-semibold text-slate-200">{t.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{t.project} · {t.assignee}</p>
                          </div>
                          <Badge variant={t.priority === "high" ? "red" : t.priority === "medium" ? "amber" : "slate"}>{t.priority}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
