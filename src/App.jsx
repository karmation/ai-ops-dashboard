import React, { useState, useCallback, useEffect } from "react";
import useAppStore from "./store/useAppStore.js";
import useUIStore from "./store/useUIStore.js";
import useLayoutStore from "./store/useLayoutStore.js";
import useAIMemory from "./store/useAIMemory.js";
import { useToast } from "./hooks/useToast.js";
import { useKeyboard } from "./hooks/useKeyboard.js";
import { Avatar, Sv, ToastContainer, Badge } from "./components/index.jsx";
import { IC, G, B } from "./utils/designTokens.js";

// Views
import DashboardView  from "./views/DashboardView.jsx";
import MeetingView    from "./views/MeetingView.jsx";
import AIHubView      from "./views/AIHubView.jsx";

// Modals
import CommandPalette from "./modals/CommandPalette.jsx";
import UserPanel      from "./modals/UserPanel.jsx";
import EditModePanel  from "./modals/EditModePanel.jsx";

// Additional Views
import HistoryView from "./views/HistoryView.jsx";
import TodoView from "./views/TodoView.jsx";
import TasksView from "./views/TasksView.jsx";
import NotesView from "./views/NotesView.jsx";
import CalendarView from "./views/CalendarView.jsx";
import TeamView from "./views/TeamView.jsx";
import AnalyticsView from "./views/AnalyticsView.jsx";
import PersonalView from "./views/PersonalView.jsx";
import AutomationView from "./views/AutomationView.jsx";
import AdminView from "./views/AdminView.jsx";

// Additional Components & Modals
import LoginScreen from "./components/LoginScreen.jsx";
import WorkspaceSwitcher from "./components/WorkspaceSwitcher.jsx";
import NewWorkspaceModal from "./modals/NewWorkspaceModal.jsx";
import LivePopup from "./modals/LivePopup.jsx";
import PostMtgModal from "./modals/PostMtgModal.jsx";

const VIEW_LABELS = {
  dashboard: "Overview", meetings: "Meetings", calendar: "Calendar",
  tasks: "Task Board", todo: "To-Do Lists", history: "Task History",
  personal: "My Analytics", notes: "Notes", team: "Team",
  analytics: "Analytics", automation: "Automation",
  admin: "Admin Panel", aihub: "AI Hub",
};

export default function App() {
  const app = useAppStore();
  const ui  = useUIStore();
  const layoutStore = useLayoutStore();
  const memory = useAIMemory();
  const { toasts, toast } = useToast();

  const [sesNotes,    setSesNotes]    = useState([]);
  const [showPostMtg, setShowPostMtg] = useState(false);
  const [endingMtg,   setEndingMtg]   = useState(null);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [aiAdaptBanner, setAiAdaptBanner] = useState(null);

  // Hydrate stores from localStorage
  useEffect(() => {
    layoutStore.hydrate();
    memory.hydrate();
    app.hydrate();
  }, []);

  // Apply AI layout on first login for this workspace+user
  useEffect(() => {
    if (!app.currentUser || !app.getCurrentWs()) return;
    const ws = app.getCurrentWs();
    const uid = app.currentUser.id;
    const profession = app.currentUser.title;
    if (!layoutStore.hasAppliedLayout(ws.id, uid) && profession) {
      const preset = layoutStore.applyProfessionLayout(ws.id, uid, profession);
      if (preset) setAiAdaptBanner({ label: preset.label, profession });
    }
  }, [app.currentUser?.id, app.currentWsId]);

  // Ctrl+K command palette
  useKeyboard([
    { key: "k", cmd: true, action: () => ui.setCmdPalette(true) },
    { key: "Escape", cmd: false, action: () => { ui.setCmdPalette(false); ui.setSearch(false); } },
  ]);

  const setState    = useCallback((u) => app.setState(u), []);
  const setView     = useCallback((v) => { ui.setView(v); setShowEditPanel(false); }, []);

  // Live meeting handlers
  const saveNote = useCallback(t => setSesNotes(p => [...p, t]), []);
  const endMeeting = useCallback(() => {
    const m = (app.state.meetings || []).find(x => x.id === app.state.activeMeetingId);
    setEndingMtg(m);
    app.setState(p => ({ ...p, activeMeetingId: null }));
    if (sesNotes.length) setShowPostMtg(true);
    else setSesNotes([]);
  }, [app.state.activeMeetingId, app.state.meetings, sesNotes]);

  const noteDecision = useCallback(dec => {
    if (dec === "include" && endingMtg) {
      const extra = "\n\n[Personal Notes]:\n" + sesNotes.map(n => `• ${n}`).join("\n");
      app.setState(prev => ({ ...prev, meetings: prev.meetings.map(m => m.id === endingMtg.id ? { ...m, transcript: (m.transcript || "") + extra, personalNotes: [...(m.personalNotes || []), ...sesNotes] } : m) }));
    } else if (dec === "private" && endingMtg) {
      app.setState(prev => ({ ...prev, meetings: prev.meetings.map(m => m.id === endingMtg.id ? { ...m, personalNotes: [...(m.personalNotes || []), ...sesNotes] } : m) }));
    }
    setSesNotes([]); setShowPostMtg(false); setEndingMtg(null);
  }, [endingMtg, sesNotes]);

  // Not logged in → show login
  if (!app.currentUser) return <LoginScreen users={app.allUsers} onLogin={u => app.handleLogin(u)} />;

  const currentWs  = app.getCurrentWs();
  const isAdmin    = app.currentUser.role === "admin";
  const activeMtg  = app.state.activeMeetingId ? (app.state.meetings || []).find(m => m.id === app.state.activeMeetingId) : null;
  const pendCt     = (app.state.tasks || []).filter(t => t.status !== "done").length;
  const todoOpenCt = (app.state.todos?.personal || []).filter(t => !t.completed).length + (app.state.todos?.assigned || []).filter(t => !t.completed).length;

  const NAV = [
    { id: "dashboard",  label: "Overview",     icon: "dashboard" },
    { id: "aihub",      label: "AI Hub",        icon: "aihub"     },
    { id: "meetings",   label: "Meetings",      icon: "meetings"  },
    { id: "calendar",   label: "Calendar",      icon: "calendar"  },
    { id: "tasks",      label: "Task Board",    icon: "tasks"     },
    { id: "todo",       label: "To-Do",         icon: "todo",     badge: todoOpenCt > 0 ? String(todoOpenCt) : null, badgeColor: "violet" },
    { id: "history",    label: "Task History",  icon: "history"   },
    { id: "personal",   label: "My Analytics",  icon: "personal"  },
    { id: "notes",      label: "Notes",         icon: "notes"     },
    { id: "team",       label: "Team",          icon: "team"      },
    { id: "analytics",  label: "Analytics",     icon: "analytics" },
    { id: "automation", label: "Automation",    icon: "automation"},
    ...(isAdmin ? [{ id: "admin", label: "Admin", icon: "shield", badge: "ADMIN", badgeColor: "cyan" }] : []),
  ];

  const renderView = () => {
    const props = { state: app.state, setState, toast, setView };
    switch (ui.view) {
      case "dashboard":  return <DashboardView {...props} editMode={ui.editMode} currentUser={app.currentUser} currentWs={currentWs} />;
      case "aihub":      return <AIHubView {...props} currentWsId={app.currentWsId} />;
      case "meetings":   return <MeetingView {...props} />;
      case "calendar":   return <CalendarView {...props} />;
      case "tasks":      return <TasksView {...props} />;
      case "todo":       return <TodoView {...props} />;
      case "history":    return <HistoryView {...props} />;
      case "personal":   return <PersonalView {...props} />;
      case "notes":      return <NotesView {...props} />;
      case "team":       return <TeamView {...props} currentUser={app.currentUser} />;
      case "analytics":  return <AnalyticsView {...props} />;
      case "automation": return <AutomationView {...props} />;
      case "admin":      return <AdminView wsRegistry={app.wsRegistry} allUsers={app.allUsers} currentWs={currentWs} currentUser={app.currentUser} state={app.state} onRenameWs={app.handleRenameWs} onDeleteWs={app.handleDeleteWs} onResetWs={() => { app.handleResetWs(); toast("Workspace reset", "success"); }} onToggleRole={app.handleToggleRole} toast={toast} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex" style={{ fontFamily: "'DM Sans',system-ui,sans-serif" }}>
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/[0.04] rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-violet-500/[0.04] rounded-full blur-3xl" />
      </div>

      {/* SIDEBAR */}
      <aside className={`${ui.sidebar ? "w-56" : "w-16"} flex-shrink-0 flex flex-col bg-[#090e19] border-r border-white/[0.06] transition-all duration-300 fixed h-full z-20`}>
        <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
          <div className={`flex items-center gap-2.5 ${!ui.sidebar && "justify-center w-full"}`}>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
              <Sv path={IC.lightning} size={14} cls="text-cyan-400" />
            </div>
            {ui.sidebar && <span className="font-black text-slate-100 tracking-tight text-sm">AI Ops</span>}
          </div>
          {ui.sidebar && <button onClick={() => ui.setSidebar(false)} className="text-slate-600 hover:text-slate-400"><Sv path={IC.chevR} size={13} cls="rotate-180" /></button>}
        </div>

        {ui.sidebar && (
          <div className="px-3 py-2.5 border-b border-white/[0.06]">
            <WorkspaceSwitcher wsRegistry={app.wsRegistry} currentWs={currentWs} currentUser={app.currentUser} onSwitch={id => app.handleSwitchWs(id)} onNew={() => ui.setNewWs(true)} />
          </div>
        )}

        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {NAV.map(item => (
            <button key={item.id} onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150
                ${ui.view === item.id ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]"}
                ${!ui.sidebar && "justify-center"}`}>
              <Sv path={IC[item.icon] || IC.star} size={14} cls="flex-shrink-0" />
              {ui.sidebar && <span className="flex-1 text-left">{item.label}</span>}
              {ui.sidebar && item.badge && (
                <span className={`text-[10px] font-black border rounded-full px-1.5 py-0.5 leading-none ${item.badgeColor === "violet" ? "text-violet-400 bg-violet-500/15 border-violet-500/25" : "text-cyan-400 bg-cyan-500/15 border-cyan-500/25"}`}>{item.badge}</span>
              )}
              {ui.sidebar && item.id === "tasks" && pendCt > 0 && !item.badge && <span className="text-[10px] font-black text-amber-400 bg-amber-500/15 border border-amber-500/25 rounded-full px-1.5 py-0.5">{pendCt}</span>}
              {ui.sidebar && item.id === "meetings" && activeMtg && <span className="relative flex h-2 w-2 flex-shrink-0"><span className="animate-ping absolute h-full w-full rounded-full bg-red-400 opacity-75" /><span className="h-2 w-2 rounded-full bg-red-500" /></span>}
            </button>
          ))}
        </nav>

        <div className="p-2 border-t border-white/[0.06]">
          <button onClick={() => ui.setUserPanel(true)} className={`w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/[0.04] transition-colors ${!ui.sidebar && "justify-center"}`}>
            <Avatar initials={app.currentUser.avatar} size="sm" />
            {ui.sidebar && <div className="min-w-0 flex-1"><div className="text-xs font-bold text-slate-300 truncate">{app.currentUser.name}</div><div className="text-xs text-slate-600 truncate">{app.currentUser.title}</div></div>}
            {ui.sidebar && <Sv path={IC.settings} size={12} cls="text-slate-600 flex-shrink-0" />}
          </button>
        </div>
        {!ui.sidebar && <button onClick={() => ui.setSidebar(true)} className="p-3 text-slate-600 hover:text-slate-400 flex justify-center"><Sv path={IC.chevR} size={15} /></button>}
      </aside>

      {/* MAIN */}
      <div className={`flex-1 flex flex-col min-w-0 ${ui.sidebar ? "ml-56" : "ml-16"} transition-all duration-300`}>
        {/* Header */}
        <header className="sticky top-0 z-10 bg-[#070b12]/85 backdrop-blur-lg border-b border-white/[0.05] px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-slate-400">{VIEW_LABELS[ui.view] || ui.view}</h1>
            {activeMtg && <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1 text-xs font-bold text-red-400"><span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />{activeMtg.title}</div>}
            <div className="hidden md:flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.07] rounded-lg px-2.5 py-1 text-xs text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: currentWs?.color === "cyan" ? "#22d3ee" : currentWs?.color === "violet" ? "#a78bfa" : currentWs?.color === "amber" ? "#fbbf24" : currentWs?.color === "emerald" ? "#34d399" : "#f472b6" }} />
              {currentWs?.name}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Search/Command trigger */}
            <button onClick={() => ui.setCmdPalette(true)}
              className={`hidden md:flex items-center gap-2 ${G} rounded-lg px-3 py-2 hover:bg-white/[0.06] transition-colors`}>
              <Sv path={IC.search} size={13} cls="text-slate-600" />
              <span className="text-sm text-slate-600 w-28">Search…</span>
              <kbd className="text-xs text-slate-700 border border-white/[0.08] rounded px-1">⌘K</kbd>
            </button>
            <button onClick={() => ui.setNotifs(n => !n)} className={`relative bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.06] p-2 rounded-lg text-slate-400 transition-colors`}>
              <Sv path={IC.bell} size={15} />
              <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500 border border-[#070b12]" />
            </button>
            <button onClick={() => ui.setUserPanel(true)} className="flex-shrink-0"><Avatar initials={app.currentUser.avatar} size="sm" /></button>
          </div>
        </header>

        {/* AI Adaptive Layout Banner */}
        {aiAdaptBanner && ui.view === "dashboard" && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-violet-500/[0.08] border border-violet-500/20 flex items-center gap-3">
            <Sv path={IC.sparkle} size={14} cls="text-violet-400 flex-shrink-0" />
            <p className="text-sm text-violet-300 flex-1">✦ AI configured your dashboard for <strong>{aiAdaptBanner.profession}</strong> — <span className="text-violet-400">{aiAdaptBanner.label}</span>. Customize in Edit Mode.</p>
            <button onClick={() => setAiAdaptBanner(null)} className="text-violet-600 hover:text-violet-400"><Sv path={IC.x} size={13} /></button>
          </div>
        )}

        {/* Page */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">{renderView()}</div>
        </main>
      </div>

      {/* COMMAND PALETTE */}
      {ui.showCmdPalette && (
        <CommandPalette
          onClose={() => ui.setCmdPalette(false)}
          onNavigate={(view, wsId) => { if (wsId) app.handleSwitchWs(wsId); if (view) setView(view); ui.setCmdPalette(false); }}
          onToggleEdit={() => { ui.toggleEditMode(); ui.setCmdPalette(false); }}
          onToggleSidebar={() => { ui.toggleSidebar(); ui.setCmdPalette(false); }}
          onNewWs={() => { ui.setNewWs(true); ui.setCmdPalette(false); }}
          appState={app.state}
          wsRegistry={app.wsRegistry}
          currentWsId={app.currentWsId}
        />
      )}

      {/* EDIT MODE FAB */}
      {ui.view === "dashboard" && (
        <>
          <button onClick={() => { ui.toggleEditMode(); setShowEditPanel(em => !em); }}
            className={`fixed bottom-6 right-6 z-[80] flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm transition-all shadow-2xl shadow-black/60
              ${ui.editMode ? "bg-cyan-500 text-slate-950" : "bg-[#0d1425] border border-white/[0.1] text-slate-400 hover:text-slate-200 hover:border-white/20"}`}>
            <Sv path={IC.edit} size={15} />
            {ui.editMode ? "Done Editing" : "Edit Layout"}
          </button>
          {showEditPanel && ui.editMode && (
            <EditModePanel
              wsId={app.currentWsId}
              userId={app.currentUser.id}
              profession={app.currentUser.title}
              onClose={() => setShowEditPanel(false)}
              onResetLayout={() => { layoutStore.resetLayout(app.currentWsId, app.currentUser.id); toast("Layout reset", "success"); }}
            />
          )}
        </>
      )}

      {/* USER PANEL */}
      {ui.showUserPanel && (
        <UserPanel
          currentUser={app.currentUser}
          onClose={() => ui.setUserPanel(false)}
          onSignOut={() => { app.handleSignOut(); ui.setUserPanel(false); }}
          onUpdateUser={u => { app.handleUpdateUser(u); toast("Profile updated", "success"); }}
        />
      )}

      {/* NEW WORKSPACE MODAL */}
      {ui.showNewWs && (
        <NewWorkspaceModal
          currentUser={app.currentUser}
          onClose={() => ui.setNewWs(false)}
          onCreate={data => { app.handleCreateWs(data); ui.setNewWs(false); toast(`Workspace "${data.name}" created`, "success"); }}
        />
      )}

      {/* LIVE NOTES */}
      {activeMtg && <LivePopup meeting={activeMtg} notes={sesNotes} onSave={saveNote} onEnd={endMeeting} />}
      {showPostMtg && endingMtg && <PostMtgModal meeting={endingMtg} notes={sesNotes} onDecision={noteDecision} />}

      <ToastContainer toasts={toasts} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap');
        *{box-sizing:border-box;}
        ::-webkit-scrollbar{width:3px;height:3px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.07);border-radius:2px;}
        ::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,0.13);}
        .line-clamp-2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
        textarea,input,select{color-scheme:dark;}
        select option{background:#0f1629;color:#cbd5e1;}
        [draggable=true]{user-select:none;}
        @keyframes slideUp{from{transform:translateY(8px);opacity:0;}to{transform:translateY(0);opacity:1;}}
      `}</style>
    </div>
  );
}
