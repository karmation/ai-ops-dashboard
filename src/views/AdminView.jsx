import React, { useState } from "react";
import { Sv, Badge, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

// ══════════════════════════════════════════════════════════════════
// ADMIN VIEW
// ══════════════════════════════════════════════════════════════════

export default function AdminView({ wsRegistry, allUsers, currentWs, currentUser, state, onRenameWs, onDeleteWs, onResetWs, onToggleRole, toast }) {
  const [tab, setTab] = useState("workspaces");
  const [editName, setEditName] = useState("");
  const [editingWs, setEditingWs] = useState(null);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead 
        title="Admin Panel" 
        sub="System administration and access control" 
        action={<Badge variant="cyan"><Sv path={IC.shield} size={11}/> Super Admin</Badge>} 
      />

      <div className="flex gap-2">
        {["workspaces", "users", "system"].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${tab === t ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "bg-white/[0.03] text-slate-400 hover:text-slate-200"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "workspaces" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-slate-200">Registered Workspaces</h3>
            <span className="text-xs text-slate-500">{wsRegistry.length} total</span>
          </div>
          {wsRegistry.map(ws => (
            <div key={ws.id} className={`${CB} flex items-center justify-between`}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg" style={{ backgroundColor: `${ws.color === 'cyan' ? '#22d3ee20' : '#a78bfa20'}`, color: ws.color === 'cyan' ? '#22d3ee' : '#a78bfa' }}>
                  {ws.name.charAt(0)}
                </div>
                <div>
                  {editingWs === ws.id ? (
                    <input 
                      autoFocus
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onKeyDown={e => { if(e.key==='Enter'){ onRenameWs(ws.id, editName); setEditingWs(null); toast("Workspace renamed","success");} }}
                      onBlur={() => setEditingWs(null)}
                      className="bg-white/[0.1] border border-cyan-500/50 rounded px-2 py-1 text-sm text-slate-100 outline-none"
                    />
                  ) : (
                    <h4 className="font-bold text-slate-200">{ws.name}</h4>
                  )}
                  <p className="text-xs text-slate-500">{ws.members.length} members · ID: {ws.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setEditingWs(ws.id); setEditName(ws.name); }} className={B.secondary}>Rename</button>
                {wsRegistry.length > 1 && <button onClick={() => onDeleteWs(ws.id)} className={B.danger}>Delete</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-slate-200">System Users</h3>
            <span className="text-xs text-slate-500">{allUsers.length} total</span>
          </div>
          {allUsers.map(u => (
            <div key={u.id} className={`${CB} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">{u.avatar}</div>
                <div>
                  <p className="font-bold text-slate-200 text-sm">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant={u.role === "admin" ? "cyan" : "slate"}>{u.role}</Badge>
                <button onClick={() => onToggleRole(u.id)} className={B.secondary}>Toggle Role</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "system" && (
        <div className={CB}>
          <h3 className="font-bold text-red-400 mb-4 flex items-center gap-2"><Sv path={IC.alert} size={16}/> Danger Zone</h3>
          <p className="text-sm text-slate-400 mb-6">These actions affect the current workspace ({currentWs.name}) and cannot be undone easily.</p>
          <div className="p-4 border border-red-500/20 bg-red-500/5 rounded-xl flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-200 text-sm">Reset Workspace State</p>
              <p className="text-xs text-slate-500 mt-1">Clears all tasks, meetings, and local data for this workspace.</p>
            </div>
            <button onClick={onResetWs} className={B.danger}>Factory Reset</button>
          </div>
        </div>
      )}
    </div>
  );
}
