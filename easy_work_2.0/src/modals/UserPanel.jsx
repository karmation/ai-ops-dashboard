import React, { useState, useRef } from "react";
import { Sv, Badge, Spin, Empty, SecHead, PriBadge, Avatar } from "../components/index.jsx";
import { IC, G, CB, B } from "../utils/designTokens.js";
import { LS_API_KEY, LS_NIM_API_KEY } from "../utils/constants.js";
import { aiUsageTracker } from "../ai/analytics/aiUsageTracker.js";

// ══════════════════════════════════════════════════════════════════
// USER PANEL — Profile, AI Settings, sign out
// ══════════════════════════════════════════════════════════════════
export default function UserPanel({ currentUser, onClose, onSignOut, onUpdateUser }) {
  const [tab, setTab] = useState("profile");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: currentUser?.name || "", email: currentUser?.email || "", title: currentUser?.title || "" });
  
  // API Keys
  const [apiKey, setApiKey] = useState(localStorage.getItem(LS_API_KEY) || "");
  const [nimApiKey, setNimApiKey] = useState(localStorage.getItem(LS_NIM_API_KEY) || "");
  const [debugMode, setDebugMode] = useState(localStorage.getItem("aiops_ai_debug") === "true");
  
  const [keyVisible, setKeyVisible] = useState(false);
  const [nimKeyVisible, setNimKeyVisible] = useState(false);

  const saveProfile = () => {
    if (!form.name) return;
    onUpdateUser({ ...currentUser, ...form });
    setEditing(false);
  };

  const saveApiSettings = () => {
    if (apiKey) localStorage.setItem(LS_API_KEY, apiKey);
    else localStorage.removeItem(LS_API_KEY);
    
    if (nimApiKey) localStorage.setItem(LS_NIM_API_KEY, nimApiKey);
    else localStorage.removeItem(LS_NIM_API_KEY);
    
    localStorage.setItem("aiops_ai_debug", debugMode);
  };

  const roleColor = { admin: "cyan", member: "violet" };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-end" onClick={onClose}>
      <div className="w-full max-w-sm h-full bg-[#080d1a]/98 border-l border-white/[0.08] flex flex-col overflow-hidden backdrop-blur-2xl shadow-2xl shadow-black/70"
        onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
          <h2 className="font-bold text-slate-200 text-sm">My Profile</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors"><Sv path={IC.x} size={16} /></button>
        </div>

        {/* Avatar + Name */}
        <div className="px-5 py-6 border-b border-white/[0.07]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-2xl font-black text-cyan-400">
              {currentUser?.avatar}
            </div>
            <div>
              <div className="font-bold text-slate-100 text-base">{currentUser?.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{currentUser?.title}</div>
              <div className="mt-1.5"><Badge variant={roleColor[currentUser?.role] || "default"}>{currentUser?.role}</Badge></div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/[0.07]">
          {[["profile", "Profile"], ["api", "API Key"], ["session", "Session"]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex-1 py-2.5 text-xs font-bold transition-colors ${tab === id ? "text-cyan-400 border-b-2 border-cyan-400" : "text-slate-600 hover:text-slate-400"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {tab === "profile" && (
            <>
              {editing ? (
                <div className="space-y-3">
                  <div><label className="text-xs text-slate-500 mb-1 block">Display Name</label><input className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
                  <div><label className="text-xs text-slate-500 mb-1 block">Email</label><input className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} /></div>
                  <div><label className="text-xs text-slate-500 mb-1 block">Title / Role</label><input className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
                  <div className="flex gap-2 pt-1"><button onClick={saveProfile} className={B.primary}>Save</button><button onClick={() => setEditing(false)} className={B.ghost}>Cancel</button></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {[["Name", currentUser?.name], ["Email", currentUser?.email], ["Title", currentUser?.title], ["Account Type", currentUser?.role]].map(([label, val]) => (
                    <div key={label} className={`${G} rounded-xl p-3`}>
                      <p className="text-[10px] text-slate-600 uppercase tracking-wider mb-0.5">{label}</p>
                      <p className="text-sm text-slate-300 font-medium">{val}</p>
                    </div>
                  ))}
                  <button onClick={() => setEditing(true)} className={`${B.secondary} w-full justify-center`}><Sv path={IC.edit} size={13} />Edit Profile</button>
                </div>
              )}
            </>
          )}

          {tab === "api" && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-cyan-500/[0.05] border border-cyan-500/20 text-xs text-slate-400 leading-relaxed">
                <Sv path={IC.key} size={13} cls="text-cyan-400 inline mr-1.5" />
                API keys are stored locally in your browser. This application uses NVIDIA NIM as the primary AI provider and Anthropic as a fallback.
              </div>
              
              {/* NVIDIA NIM Key */}
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">NVIDIA NIM API Key (Primary)</label>
                <div className="flex gap-2">
                  <input
                    type={nimKeyVisible ? "text" : "password"}
                    className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 font-mono placeholder-slate-700 focus:outline-none focus:border-cyan-500/50"
                    placeholder="nvapi-..."
                    value={nimApiKey}
                    onChange={e => setNimApiKey(e.target.value)}
                  />
                  <button onClick={() => setNimKeyVisible(v => !v)} className={B.icon} title="Toggle visibility">
                    <Sv path={IC.eye} size={14} />
                  </button>
                </div>
              </div>

              {/* Anthropic Key */}
              <div>
                <label className="text-xs text-slate-500 mb-1.5 block">Anthropic API Key (Fallback)</label>
                <div className="flex gap-2">
                  <input
                    type={keyVisible ? "text" : "password"}
                    className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 font-mono placeholder-slate-700 focus:outline-none"
                    placeholder="sk-ant-..."
                    value={apiKey}
                    onChange={e => setApiKey(e.target.value)}
                  />
                  <button onClick={() => setKeyVisible(v => !v)} className={B.icon} title="Toggle visibility">
                    <Sv path={IC.eye} size={14} />
                  </button>
                </div>
              </div>
              
              {/* Debug Mode */}
              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={debugMode} 
                  onChange={e => setDebugMode(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-transparent text-cyan-500 focus:ring-cyan-500/50"
                />
                <div>
                  <div className="text-sm font-medium text-slate-300">AI Debug Mode</div>
                  <div className="text-xs text-slate-500">Log prompts, routing, and telemetry to the console</div>
                </div>
              </label>

              <div className="flex gap-2 pt-2">
                <button onClick={saveApiSettings} className={B.primary}><Sv path={IC.check} size={13} />Save AI Settings</button>
              </div>
            </div>
          )}

          {tab === "session" && (
            <div className="space-y-4">
              <div className={`${G} rounded-xl p-4 space-y-2`}>
                <p className="text-xs text-slate-500">Signed in as</p>
                <p className="text-sm font-bold text-slate-200">{currentUser?.name}</p>
                <p className="text-xs text-slate-500">{currentUser?.email}</p>
              </div>
              <button onClick={() => { onSignOut(); onClose(); }} className={`${B.danger} w-full justify-center`}>
                <Sv path={IC.logout} size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
