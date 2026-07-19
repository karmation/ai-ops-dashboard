import React, { useState, useMemo } from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";

function Bar({ value, max, color = "cyan" }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const grad = { cyan: "from-cyan-500 to-cyan-400", violet: "from-violet-500 to-violet-400", amber: "from-amber-500 to-amber-400", emerald: "from-emerald-500 to-emerald-400" };
  return (
    <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
      <div className={`h-full bg-gradient-to-r ${grad[color] || grad.cyan} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function StatCard({ label, value, sub, color = "cyan", icon }) {
  const col = { cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20", violet: "text-violet-400 bg-violet-500/10 border-violet-500/20", amber: "text-amber-400 bg-amber-500/10 border-amber-500/20", emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
  return (
    <div className={`${CB} flex items-center gap-4`}>
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${col[color]}`}>
        <Sv path={IC[icon] || IC.analytics} size={16} />
      </div>
      <div>
        <p className="text-2xl font-black text-slate-100">{value}</p>
        <p className="text-xs font-bold text-slate-400">{label}</p>
        {sub && <p className="text-[10px] text-slate-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const WEEK_LABELS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

export default function AnalyticsView({ state }) {
  const [tab, setTab] = useState("velocity");
  const pa = state.personalAnalytics || {};
  const tasks = state.tasks || [];
  const taskHistory = state.taskHistory || [];
  const meetings = state.meetings || [];
  const team = state.team || [];
  const automations = state.automations || [];

  const done = tasks.filter(t => t.status === "done").length;
  const inProg = tasks.filter(t => t.status === "in_progress").length;
  const total = tasks.length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
  const completedMtgs = meetings.filter(m => m.status === "completed").length;
  const activeAutos = automations.filter(a => a.active).length;
  const avgProd = team.length > 0 ? Math.round(team.reduce((s,m) => s + (m.productivity || 0), 0) / team.length) : 0;

  const weeklyTasks = pa.weeklyTasksDone || [3,5,2,7,4,1,0];
  const weeklyMtg   = pa.weeklyMeetingHours || [2.5,4,1.5,5,3,0.5,0];
  const weeklyFocus = pa.weeklyFocusHours || [5,3,6,2,4,2,1];

  const projectBreakdown = useMemo(() => {
    const map = {};
    [...tasks, ...taskHistory].forEach(t => { map[t.project] = (map[t.project] || 0) + 1; });
    return Object.entries(map).sort((a,b) => b[1] - a[1]);
  }, [tasks, taskHistory]);

  const TABS = [{ id:"velocity", label:"Velocity" }, { id:"meetings", label:"Meetings" }, { id:"team", label:"Team" }, { id:"projects", label:"Projects" }];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Workspace Analytics" sub="Team velocity, task completion, and productivity trends" />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Completion Rate" value={`${completionRate}%`} sub={`${done}/${total} tasks`} color="emerald" icon="check" />
        <StatCard label="In Progress" value={inProg} sub="active tasks" color="cyan" icon="tasks" />
        <StatCard label="Meetings Done" value={completedMtgs} sub="this workspace" color="violet" icon="meetings" />
        <StatCard label="Team Avg Productivity" value={`${avgProd}%`} sub={`${team.length} members`} color="amber" icon="team" />
      </div>

      {/* Tab Nav */}
      <div className="flex gap-2">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${tab === t.id ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/25" : "bg-white/[0.03] text-slate-500 border border-white/[0.07] hover:text-slate-300"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Velocity Tab */}
      {tab === "velocity" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={CB}>
            <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2"><Sv path={IC.tasks} size={14} cls="text-cyan-400" /> Tasks Completed (This Week)</h3>
            <div className="space-y-3">
              {WEEK_LABELS.map((day, i) => (
                <div key={day} className="flex items-center gap-3">
                  <span className="w-8 text-xs font-bold text-slate-500">{day}</span>
                  <div className="flex-1"><Bar value={weeklyTasks[i] || 0} max={Math.max(...weeklyTasks, 1)} color="cyan" /></div>
                  <span className="w-4 text-xs text-slate-400 text-right font-bold">{weeklyTasks[i] || 0}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={CB}>
            <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2"><Sv path={IC.clock} size={14} cls="text-violet-400" /> Focus Hours (This Week)</h3>
            <div className="space-y-3">
              {WEEK_LABELS.map((day, i) => (
                <div key={day} className="flex items-center gap-3">
                  <span className="w-8 text-xs font-bold text-slate-500">{day}</span>
                  <div className="flex-1"><Bar value={weeklyFocus[i] || 0} max={Math.max(...weeklyFocus, 1)} color="violet" /></div>
                  <span className="w-6 text-xs text-slate-400 text-right font-bold">{weeklyFocus[i] || 0}h</span>
                </div>
              ))}
            </div>
          </div>
          <div className={CB + " lg:col-span-2"}>
            <h3 className="text-sm font-bold text-slate-300 mb-4">Task Status Breakdown</h3>
            <div className="grid grid-cols-3 gap-4">
              {[{label:"Todo", count:tasks.filter(t=>t.status==="todo").length, color:"amber"}, {label:"In Progress", count:inProg, color:"cyan"}, {label:"Done", count:done, color:"emerald"}].map(s => (
                <div key={s.label} className="text-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <p className={`text-3xl font-black mb-1 ${s.color === "cyan" ? "text-cyan-400" : s.color === "emerald" ? "text-emerald-400" : "text-amber-400"}`}>{s.count}</p>
                  <p className="text-xs text-slate-500 font-semibold">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Meetings Tab */}
      {tab === "meetings" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={CB}>
            <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2"><Sv path={IC.meetings} size={14} cls="text-violet-400" /> Meeting Hours (This Week)</h3>
            <div className="space-y-3">
              {WEEK_LABELS.map((day, i) => (
                <div key={day} className="flex items-center gap-3">
                  <span className="w-8 text-xs font-bold text-slate-500">{day}</span>
                  <div className="flex-1"><Bar value={weeklyMtg[i] || 0} max={Math.max(...weeklyMtg, 1)} color="violet" /></div>
                  <span className="w-6 text-xs text-slate-400 text-right font-bold">{weeklyMtg[i] || 0}h</span>
                </div>
              ))}
            </div>
          </div>
          <div className={CB}>
            <h3 className="text-sm font-bold text-slate-300 mb-4">Meeting Overview</h3>
            <div className="space-y-3">
              {[{label:"Total Meetings", val: meetings.length, icon:"meetings", color:"violet"}, {label:"Completed", val:completedMtgs, icon:"check", color:"emerald"}, {label:"Upcoming", val:meetings.filter(m=>m.status==="upcoming").length, icon:"calendar", color:"cyan"}, {label:"Meeting Effectiveness", val:`${pa.meetingEffectiveness || 74}%`, icon:"trend", color:"amber"}].map(s => (
                <div key={s.label} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <div className="flex items-center gap-3">
                    <Sv path={IC[s.icon]} size={14} cls={s.color === "cyan" ? "text-cyan-400" : s.color === "violet" ? "text-violet-400" : s.color === "emerald" ? "text-emerald-400" : "text-amber-400"} />
                    <span className="text-xs text-slate-400">{s.label}</span>
                  </div>
                  <span className="text-sm font-black text-slate-200">{s.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Team Tab */}
      {tab === "team" && (
        <div className={CB}>
          <h3 className="text-sm font-bold text-slate-300 mb-4">Team Productivity</h3>
          {team.length === 0 ? <Empty icon="team" title="No team data" sub="Add team members to see metrics." /> : (
            <div className="space-y-4">
              {[...team].sort((a,b) => (b.productivity||0) - (a.productivity||0)).map(m => (
                <div key={m.id} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-xs font-bold text-cyan-400 flex-shrink-0">{m.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-bold text-slate-300 truncate">{m.name}</span>
                      <span className="text-xs font-black text-cyan-400 ml-2">{m.productivity}%</span>
                    </div>
                    <Bar value={m.productivity} max={100} color={(m.productivity||0) >= 85 ? "emerald" : (m.productivity||0) >= 70 ? "cyan" : "amber"} />
                    <p className="text-[10px] text-slate-600 mt-1">{m.role}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Projects Tab */}
      {tab === "projects" && (
        <div className={CB}>
          <h3 className="text-sm font-bold text-slate-300 mb-4">Work by Project</h3>
          {projectBreakdown.length === 0 ? <Empty icon="analytics" title="No project data" sub="Create tasks to see project breakdown." /> : (
            <div className="space-y-3">
              {projectBreakdown.map(([proj, count], i) => {
                const colors = ["cyan","violet","amber","emerald","pink"];
                const c = colors[i % colors.length];
                const max = projectBreakdown[0][1];
                return (
                  <div key={proj} className="flex items-center gap-3">
                    <span className="w-24 text-xs font-bold text-slate-400 truncate">{proj}</span>
                    <div className="flex-1"><Bar value={count} max={max} color={c} /></div>
                    <span className="w-8 text-xs font-bold text-right" style={{ color: c === "cyan" ? "#22d3ee" : c === "violet" ? "#a78bfa" : c === "amber" ? "#fbbf24" : c === "emerald" ? "#34d399" : "#f472b6" }}>{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
