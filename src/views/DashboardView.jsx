import React, { useMemo } from "react";
import { Sv, Avatar, Badge } from "../components/index.jsx";
import { IC, G, CB, B } from "../utils/designTokens.js";
import { fmtTime, fmtShort, fmtDate } from "../utils/formatters.js";
import { ME } from "../utils/seedData.js";
import GridLayout from "../layouts/GridLayout.jsx";
import WidgetWrapper from "../widgets/WidgetWrapper.jsx";
import useLayoutStore from "../store/useLayoutStore.js";

// ══════════════════════════════════════════════════════════════════
// DASHBOARD VIEW — Modular widget grid with AI adaptive layouts
// ══════════════════════════════════════════════════════════════════

const WS_COLOR_HEX = { cyan:"#22d3ee", violet:"#a78bfa", amber:"#fbbf24", emerald:"#34d399", pink:"#f472b6" };

export default function DashboardView({ state, setView, editMode, currentUser, currentWs }) {
  const layoutStore = useLayoutStore();

  const wsId  = currentWs?.id  || "ws_001";
  const uid   = currentUser?.id || "user_001";

  const layouts = useMemo(() => ({
    lg: layoutStore.getLayout(wsId, uid, "lg"),
    md: layoutStore.getLayout(wsId, uid, "md"),
    sm: layoutStore.getLayout(wsId, uid, "sm"),
  }), [wsId, uid, layoutStore.layouts]);

  const hiddenWidgets = layoutStore.getHiddenWidgets(wsId, uid);

  const handleLayoutChange = (_, allLayouts) => {
    if (!editMode) return;
    layoutStore.saveLayout(wsId, uid, "lg", allLayouts.lg || []);
    layoutStore.saveLayout(wsId, uid, "md", allLayouts.md || []);
    layoutStore.saveLayout(wsId, uid, "sm", allLayouts.sm || []);
  };

  const handleHide = (widgetId) => layoutStore.toggleWidget(wsId, uid, widgetId);

  // Dashboard data
  const td         = new Date();
  const todayMtgs  = (state.meetings || []).filter(m => m.date && new Date(m.date).toDateString() === td.toDateString());
  const pending    = (state.tasks || []).filter(t => t.status !== "done");
  const highPri    = pending.filter(t => t.priority === "high");
  const todoOpen   = (state.todos?.personal || []).filter(t => !t.completed).length
                   + (state.todos?.assigned || []).filter(t => !t.completed).length;
  const archived   = (state.taskHistory || []).filter(t => {
    if (!t.archivedAt) return false;
    const days = Math.floor((Date.now() - new Date(t.archivedAt)) / 86400000);
    return days === 0;
  }).length;

  const greeting = td.getHours() < 12 ? "morning" : td.getHours() < 17 ? "afternoon" : "evening";

  const STAT_CARDS = [
    { l: "Today's Meetings", v: todayMtgs.length, s: "scheduled",             c: "cyan",    ic: "meetings", action: () => setView("meetings") },
    { l: "Active Tasks",     v: pending.length,   s: `${highPri.length} urgent`, c: "amber", ic: "tasks",    action: () => setView("tasks")    },
    { l: "Open To-Dos",      v: todoOpen,          s: "personal + assigned",   c: "violet",  ic: "todo",     action: () => setView("todo")     },
    { l: "Completed Today",  v: archived,          s: "tasks archived",         c: "emerald", ic: "history",  action: () => setView("history")  },
  ];

  const renderWidget = (id) => {
    if (hiddenWidgets.includes(id)) return null;

    const wrapperProps = { id, editMode, onHide: handleHide };

    switch (id) {
      case "stats":
        return (
          <WidgetWrapper {...wrapperProps} title="Overview Stats" icon="dashboard">
            {/* Greeting */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-slate-400 text-xs font-medium tracking-wide uppercase mb-1">{td.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}</p>
                <h1 className="text-xl font-black text-slate-100 tracking-tight">
                  Good {greeting}, {(currentUser?.name || ME.name).split(" ")[0]} 👋
                </h1>
              </div>
              <div className="hidden sm:flex flex-col items-center justify-center w-12 h-12 bg-white/[0.03] border border-white/[0.08] rounded-xl shadow-inner">
                <div className="text-lg font-black text-slate-100 leading-none">{td.getDate()}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{td.toLocaleDateString("en-US",{month:"short"})}</div>
              </div>
            </div>
            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3">
              {STAT_CARDS.map((k, i) => (
                <button key={i} onClick={k.action}
                  className="bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] rounded-xl p-4 text-left transition-all group">
                  <div className={`w-7 h-7 rounded-lg bg-${k.c}-500/10 text-${k.c}-400 flex items-center justify-center mb-2`}>
                    <Sv path={IC[k.ic]} size={13} />
                  </div>
                  <div className="text-2xl font-black text-slate-100 mb-0.5">{k.v}</div>
                  <div className="text-[11px] text-slate-500">{k.l}</div>
                  <div className={`text-[11px] text-${k.c}-400 mt-1 font-medium`}>{k.s}</div>
                </button>
              ))}
            </div>
          </WidgetWrapper>
        );

      case "schedule":
        return (
          <WidgetWrapper {...wrapperProps} title="Today's Schedule" icon="calendar">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-200 text-sm">Today's Schedule</h3>
              <button onClick={() => setView("calendar")} className="text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1 text-xs">
                Calendar <Sv path={IC.chevR} size={12} />
              </button>
            </div>
            {todayMtgs.length === 0 ? (
              <div className="text-center py-5 text-slate-500 text-sm bg-white/[0.02] rounded-xl border border-white/[0.05]">
                <Sv path={IC.calendar} size={20} cls="mx-auto mb-2 opacity-40 text-cyan-400" />
                No meetings today — focus time!
              </div>
            ) : (
              <div className="space-y-2.5">
                {todayMtgs.map(m => (
                  <div key={m.id} onClick={() => setView("meetings")}
                    className="flex items-center gap-3 p-3 rounded-lg border border-white/[0.04] hover:bg-white/[0.04] transition-colors cursor-pointer">
                    <div className="w-1 h-10 rounded-full bg-cyan-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-200 text-sm truncate">{m.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{fmtTime(m.date)} · {(m.participants || []).length} participants</div>
                    </div>
                    <a href={m.link} target="_blank" rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()} className="text-cyan-400 hover:text-cyan-300">
                      <Sv path={IC.link} size={13} />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </WidgetWrapper>
        );

      case "priority":
        return (
          <WidgetWrapper {...wrapperProps} title="Priority Tasks" icon="tasks">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-200 text-sm">Priority Tasks</h3>
              <button onClick={() => setView("tasks")} className="text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1 text-xs">
                All <Sv path={IC.chevR} size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {highPri.slice(0, 5).map(t => (
                <div key={t.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-white/[0.03] transition-colors cursor-pointer group">
                  <div className="w-4 h-4 rounded border border-white/20 flex-shrink-0 mt-0.5 group-hover:border-cyan-500/40 transition-colors" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-300 font-medium truncate">{t.title}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-600">{(t.assignee || "Unassigned").split(" ")[0]}</span>
                      <span className="text-xs text-red-400">Due {fmtShort(t.due)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {highPri.length === 0 && (
                <div className="text-center py-5 text-slate-500 text-xs bg-white/[0.02] rounded-xl border border-white/[0.05]">
                  <Sv path={IC.check} size={20} cls="mx-auto mb-2 text-emerald-400/50" />
                  All caught up!
                </div>
              )}
            </div>
          </WidgetWrapper>
        );

      case "notes":
        return (
          <WidgetWrapper {...wrapperProps} title="Recent Notes" icon="notes">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-200 text-sm">Recent Notes</h3>
              <button onClick={() => setView("notes")} className="text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1 text-xs">
                All <Sv path={IC.chevR} size={12} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(state.notes || []).slice(0, 3).map(n => (
                <div key={n.id} onClick={() => setView("notes")}
                  className="p-3 rounded-lg border border-white/[0.05] hover:bg-white/[0.04] transition-colors cursor-pointer">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="text-sm font-medium text-slate-200 truncate">{n.title}</h4>
                    <span className="text-[11px] text-slate-600 flex-shrink-0">{fmtDate(n.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{n.content}</p>
                </div>
              ))}
            </div>
          </WidgetWrapper>
        );

      default:
        return null;
    }
  };

  // Build visible layout items
  const visibleLayouts = {
    lg: (layouts.lg || []).filter(item => !hiddenWidgets.includes(item.i)),
    md: (layouts.md || []).filter(item => !hiddenWidgets.includes(item.i)),
    sm: (layouts.sm || []).filter(item => !hiddenWidgets.includes(item.i)),
  };

  return (
    <div className="space-y-0">
      <GridLayout
        layouts={visibleLayouts}
        onLayoutChange={handleLayoutChange}
        editMode={editMode}
        rowHeight={60}
      >
        {(layouts.lg || [])
          .filter(item => !hiddenWidgets.includes(item.i))
          .map(item => (
            <div key={item.i}>
              {renderWidget(item.i)}
            </div>
          ))
        }
      </GridLayout>
    </div>
  );
}
