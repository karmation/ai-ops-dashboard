import React, { useState } from "react";
import { Sv, SecHead, Empty, Badge, Avatar } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";

const ROLES = ["member", "admin", "super admin"];
const ROLE_COLORS = { admin: "cyan", "super admin": "violet", member: "slate" };

function InviteModal({ onClose, onInvite }) {
  const [name,  setName]  = useState("");
  const [email, setEmail] = useState("");
  const [role,  setRole]  = useState("member");
  const [title, setTitle] = useState("");
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-md bg-[#0d1525] border border-white/[0.09] rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-sm font-bold text-slate-200">Invite Team Member</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300"><Sv path={IC.x} size={16} /></button>
        </div>
        <div className="p-6 space-y-4">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Job title (e.g. Lead Engineer)" className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2">Role</p>
            <div className="flex gap-2">{ROLES.map(r => <button key={r} onClick={() => setRole(r)} className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${role === r ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/25" : "bg-white/[0.03] text-slate-500 border-white/[0.07] hover:text-slate-300"}`}>{r}</button>)}</div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07]">
          <button onClick={onClose} className={B.secondary}>Cancel</button>
          <button onClick={() => { if (name.trim() && email.trim()) { onInvite({ name: name.trim(), email: email.trim(), role, title: title.trim() }); onClose(); } }} className={B.primary} disabled={!name.trim() || !email.trim()}><Sv path={IC.plus} size={14} /> Invite</button>
        </div>
      </div>
    </div>
  );
}

export default function TeamView({ state, setState, toast, currentUser }) {
  const team = state.team || [];
  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);

  const isAdmin = currentUser?.role === "admin";
  const filtered = team.filter(m => !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.role.toLowerCase().includes(search.toLowerCase()));

  const handleInvite = ({ name, email, role, title }) => {
    const initials = name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
    const newMember = { id: `tm_${Date.now()}`, name, email, role: title || role, avatar: initials, productivity: 80 };
    setState(p => ({ ...p, team: [...(p.team || []), newMember] }));
    toast(`${name} invited to the workspace`, "success");
  };

  const handleRemove = (id, name) => {
    setState(p => ({ ...p, team: (p.team || []).filter(m => m.id !== id) }));
    toast(`${name} removed from workspace`, "info");
  };

  const prodColor = (p) => p >= 85 ? "emerald" : p >= 70 ? "cyan" : "amber";
  const prodGrad  = (p) => p >= 85 ? "from-emerald-500 to-emerald-400" : p >= 70 ? "from-cyan-500 to-cyan-400" : "from-amber-500 to-amber-400";

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Team Directory" sub={`${team.length} members in this workspace`}
        action={isAdmin && <button onClick={() => setShowInvite(true)} className={B.primary}><Sv path={IC.plus} size={14} /> Invite Member</button>} />

      {/* Search */}
      <div className={`flex items-center gap-2 ${G} rounded-xl px-3 py-2.5 max-w-sm`}>
        <Sv path={IC.search} size={14} cls="text-slate-500 flex-shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..." className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none" />
        {search && <button onClick={() => setSearch("")}><Sv path={IC.x} size={12} cls="text-slate-600 hover:text-slate-400" /></button>}
      </div>

      {/* Team Grid */}
      {filtered.length === 0 ? (
        <Empty icon="team" title="No members found" sub={search ? "Try a different search." : "Invite your first team member."} action={isAdmin && !search && <button onClick={() => setShowInvite(true)} className={B.primary}><Sv path={IC.plus} size={14} /> Invite</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(m => (
            <div key={m.id} className={`${CB} flex flex-col group hover:border-white/[0.12] transition-all`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-lg font-black text-cyan-400">{m.avatar}</div>
                  <div>
                    <p className="font-bold text-slate-200 text-sm">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.role}</p>
                  </div>
                </div>
                {isAdmin && m.id !== currentUser?.id && (
                  <button onClick={() => handleRemove(m.id, m.name)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400"><Sv path={IC.trash} size={13} /></button>
                )}
              </div>

              {/* Productivity */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 font-medium">Productivity</span>
                  <span className={`font-black ${prodColor(m.productivity) === "emerald" ? "text-emerald-400" : prodColor(m.productivity) === "cyan" ? "text-cyan-400" : "text-amber-400"}`}>{m.productivity}%</span>
                </div>
                <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${prodGrad(m.productivity)} rounded-full transition-all duration-700`} style={{ width: `${m.productivity}%` }} />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/[0.05]">
                <Badge variant={ROLE_COLORS[m.role] || "slate"}>{m.role}</Badge>
                {m.email && <span className="text-[10px] text-slate-600 truncate ml-2">{m.email}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showInvite && <InviteModal onClose={() => setShowInvite(false)} onInvite={handleInvite} />}
    </div>
  );
}
