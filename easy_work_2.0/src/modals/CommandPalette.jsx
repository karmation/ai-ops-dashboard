import React, { useState, useEffect, useRef, useMemo } from "react";
import { Sv, Spin } from "../components/index.jsx";
import { IC, G } from "../utils/designTokens.js";
import { runAI } from "../ai/aiService.js";

// ══════════════════════════════════════════════════════════════════
// COMMAND PALETTE — Ctrl+K overlay command system
// ══════════════════════════════════════════════════════════════════

const NAV_COMMANDS = [
  { id: "nav_dashboard",  label: "Go to Overview",       icon: "dashboard", action: "navigate", view: "dashboard",  category: "Navigate" },
  { id: "nav_meetings",   label: "Go to Meetings",        icon: "meetings",  action: "navigate", view: "meetings",   category: "Navigate" },
  { id: "nav_tasks",      label: "Go to Task Board",      icon: "tasks",     action: "navigate", view: "tasks",      category: "Navigate" },
  { id: "nav_todo",       label: "Go to To-Do",           icon: "todo",      action: "navigate", view: "todo",       category: "Navigate" },
  { id: "nav_notes",      label: "Go to Notes",           icon: "notes",     action: "navigate", view: "notes",      category: "Navigate" },
  { id: "nav_analytics",  label: "Go to Analytics",       icon: "analytics", action: "navigate", view: "analytics",  category: "Navigate" },
  { id: "nav_aihub",      label: "Go to AI Hub",          icon: "aihub",     action: "navigate", view: "aihub",      category: "Navigate" },
  { id: "nav_calendar",   label: "Go to Calendar",        icon: "calendar",  action: "navigate", view: "calendar",   category: "Navigate" },
  { id: "nav_team",       label: "Go to Team",            icon: "team",      action: "navigate", view: "team",       category: "Navigate" },
  { id: "nav_admin",      label: "Go to Admin Panel",     icon: "shield",    action: "navigate", view: "admin",      category: "Navigate" },
  { id: "nav_automation", label: "Go to Automation",      icon: "automation",action: "navigate", view: "automation", category: "Navigate" },
  { id: "nav_history",    label: "Go to Task History",    icon: "history",   action: "navigate", view: "history",    category: "Navigate" },
  { id: "nav_personal",   label: "Go to My Analytics",   icon: "personal",  action: "navigate", view: "personal",   category: "Navigate" },
  { id: "ui_edit_mode",   label: "Toggle Edit Mode",      icon: "edit",      action: "toggle_edit", category: "Interface" },
  { id: "ui_sidebar",     label: "Toggle Sidebar",        icon: "grid",      action: "toggle_sidebar", category: "Interface" },
  { id: "ui_new_ws",      label: "Create New Workspace",  icon: "workspace", action: "new_workspace", category: "Workspace" },
];

function fuzzyMatch(str, query) {
  if (!query) return true;
  const s = str.toLowerCase();
  const q = query.toLowerCase();
  if (s.includes(q)) return true;
  // Simple fuzzy: all query chars appear in order
  let qi = 0;
  for (let i = 0; i < s.length && qi < q.length; i++) {
    if (s[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

export default function CommandPalette({ onClose, onNavigate, onToggleEdit, onToggleSidebar, onNewWs, appState, wsRegistry, currentWsId }) {
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);
  const [aiMode, setAiMode] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoad, setAiLoad] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  // Build dynamic commands from app state
  const dynamicCommands = useMemo(() => {
    const cmds = [...NAV_COMMANDS];

    // Workspace switch commands
    wsRegistry.forEach(ws => {
      if (ws.id !== currentWsId) {
        cmds.push({
          id: `switch_${ws.id}`,
          label: `Switch to ${ws.name}`,
          icon: "workspace",
          action: "switch_ws",
          wsId: ws.id,
          category: "Workspace",
        });
      }
    });

    // Recent tasks as quick nav
    (appState?.tasks || []).slice(0, 3).forEach(t => {
      cmds.push({
        id: `task_${t.id}`,
        label: `Task: ${t.title}`,
        sub: t.assignee,
        icon: "tasks",
        action: "navigate",
        view: "tasks",
        category: "Recent",
      });
    });

    // Recent notes
    (appState?.notes || []).slice(0, 2).forEach(n => {
      cmds.push({
        id: `note_${n.id}`,
        label: `Note: ${n.title}`,
        icon: "notes",
        action: "navigate",
        view: "notes",
        category: "Recent",
      });
    });

    return cmds;
  }, [wsRegistry, currentWsId, appState]);

  const isAskCommand = query.startsWith("ask ") || query.startsWith("/ask ");

  const filtered = useMemo(() => {
    if (!query || isAskCommand) return dynamicCommands;
    return dynamicCommands.filter(cmd =>
      fuzzyMatch(cmd.label, query) || fuzzyMatch(cmd.category, query)
    );
  }, [query, dynamicCommands, isAskCommand]);

  // Group results by category
  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach(cmd => {
      if (!map[cmd.category]) map[cmd.category] = [];
      map[cmd.category].push(cmd);
    });
    return Object.entries(map);
  }, [filtered]);

  const flatList = filtered;

  useEffect(() => { setSel(0); }, [query]);

  const execute = (cmd) => {
    if (!cmd) return;
    switch (cmd.action) {
      case "navigate":       onNavigate(cmd.view); break;
      case "toggle_edit":    onToggleEdit(); break;
      case "toggle_sidebar": onToggleSidebar(); break;
      case "new_workspace":  onNewWs(); break;
      case "switch_ws":      onNavigate(null, cmd.wsId); break;
    }
    onClose();
  };

  const askAI = async () => {
    const q = query.replace(/^(ask |\/ask )/i, "").trim();
    if (!q) return;
    setAiMode(true);
    setAiQuery(q);
    setAiLoad(true);
    setAiAnswer("");
    try {
      const context = `
Workspace: ${wsRegistry.find(w => w.id === currentWsId)?.name}
Active tasks: ${(appState?.tasks || []).filter(t => t.status !== "done").length}
Meetings: ${(appState?.meetings || []).length}
Open todos: ${(appState?.todos?.personal || []).filter(t => !t.completed).length + (appState?.todos?.assigned || []).filter(t => !t.completed).length}
Recent notes: ${(appState?.notes || []).slice(0, 2).map(n => n.title).join(", ")}
      `.trim();
      const answer = await runAI({
        task: "command_palette",
        systemPrompt: "You are an AI assistant for an ops dashboard. Answer concisely based on workspace context.",
        prompt: `Context:\n${context}\n\nQuestion: ${q}`,
        workspaceId: currentWsId,
        userId: "default_user",
        parseJson: false
      });
      setAiAnswer(answer);
    } catch {
      setAiAnswer("Could not connect to AI. Check your AI Settings in User Panel.");
    }
    setAiLoad(false);
  };

  const handleKey = (e) => {
    if (e.key === "Escape") { onClose(); return; }
    if (e.key === "Enter") {
      if (isAskCommand) { askAI(); return; }
      execute(flatList[sel]);
      return;
    }
    if (e.key === "ArrowDown") { setSel(s => Math.min(s + 1, flatList.length - 1)); e.preventDefault(); }
    if (e.key === "ArrowUp")   { setSel(s => Math.max(s - 1, 0)); e.preventDefault(); }
  };

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[sel];
    el?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[10vh] px-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl bg-[#080d1a]/98 border border-white/[0.1] rounded-2xl shadow-2xl shadow-black/80 overflow-hidden backdrop-blur-2xl"
        onClick={e => e.stopPropagation()}
        style={{ filter: "drop-shadow(0 24px 64px rgba(0,0,0,0.8))" }}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.07]">
          <Sv path={isAskCommand ? IC.ai : IC.command} size={16} cls="text-cyan-400 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setAiMode(false); setAiAnswer(""); }}
            onKeyDown={handleKey}
            placeholder={`Type a command or "ask [question]"…`}
            className="flex-1 bg-transparent text-slate-200 text-sm placeholder-slate-600 focus:outline-none"
          />
          <div className="flex gap-1 flex-shrink-0">
            <kbd className="text-[10px] text-slate-600 border border-white/[0.08] rounded px-1.5 py-0.5 font-mono">↑↓</kbd>
            <kbd className="text-[10px] text-slate-600 border border-white/[0.08] rounded px-1.5 py-0.5 font-mono">↵</kbd>
            <kbd className="text-[10px] text-slate-600 border border-white/[0.08] rounded px-1.5 py-0.5 font-mono">Esc</kbd>
          </div>
        </div>

        {/* AI Answer */}
        {aiMode && (
          <div className="px-4 py-4 border-b border-white/[0.07] bg-violet-500/[0.04]">
            <div className="flex items-center gap-2 mb-2">
              <Sv path={IC.ai} size={13} cls="text-violet-400" />
              <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">AI Answer</span>
              {aiLoad && <Spin size={12} />}
            </div>
            {aiAnswer
              ? <p className="text-sm text-slate-300 leading-relaxed">{aiAnswer}</p>
              : aiLoad
                ? <p className="text-xs text-slate-500">Thinking…</p>
                : null
            }
          </div>
        )}

        {/* Command list */}
        {!aiMode && (
          <div ref={listRef} className="max-h-80 overflow-y-auto py-2">
            {isAskCommand ? (
              <div className="px-4 py-4 text-center">
                <p className="text-sm text-slate-400">Press <kbd className="text-[10px] border border-white/[0.08] rounded px-1.5 py-0.5 font-mono text-cyan-400">↵ Enter</kbd> to ask AI</p>
                <p className="text-xs text-slate-600 mt-1">"{query.replace(/^(ask |\/ask )/i, "")}"</p>
              </div>
            ) : grouped.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-600">No commands found</p>
            ) : (
              grouped.map(([category, cmds]) => (
                <div key={category}>
                  <p className="px-4 py-1.5 text-[10px] font-black text-slate-600 uppercase tracking-wider">{category}</p>
                  {cmds.map((cmd) => {
                    const idx = flatList.indexOf(cmd);
                    const isActive = idx === sel;
                    return (
                      <button
                        key={cmd.id}
                        onClick={() => execute(cmd)}
                        onMouseEnter={() => setSel(idx)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors
                          ${isActive ? "bg-cyan-500/10 text-cyan-400" : "text-slate-400 hover:bg-white/[0.03]"}`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors
                          ${isActive ? "bg-cyan-500/20" : "bg-white/[0.04]"}`}>
                          <Sv path={IC[cmd.icon] || IC.star} size={13} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{cmd.label}</p>
                          {cmd.sub && <p className="text-xs text-slate-600 truncate">{cmd.sub}</p>}
                        </div>
                        {isActive && <Sv path={IC.chevR} size={12} cls="flex-shrink-0 opacity-60" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        )}

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-white/[0.05] flex items-center gap-4 bg-white/[0.01]">
          <span className="text-[10px] text-slate-700">Type <span className="text-violet-500 font-mono">ask</span> to query AI about your workspace</span>
          <div className="flex-1" />
          <span className="text-[10px] text-slate-700">Ctrl+K to open · Esc to close</span>
        </div>
      </div>
    </div>
  );
}
