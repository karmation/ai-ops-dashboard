import React from "react";
import { Sv, Avatar, Badge } from "./index.jsx";
import { IC } from "../utils/designTokens.js";

export default function LoginScreen({ users, onLogin }) {
  return (
    <div className="min-h-screen bg-[#070b12] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0a0f1a] border border-white/[0.09] rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto mb-4 text-cyan-400">
            <Sv path={IC.lightning} size={28} />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Welcome to AI Ops</h1>
          <p className="text-slate-500 mt-2 text-sm">Select a profile to continue</p>
        </div>
        <div className="space-y-3">
          {users.map(u => (
            <button key={u.id} onClick={() => onLogin(u)} className="w-full flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/[0.1] transition-all text-left group">
              <Avatar initials={u.avatar} size="md" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">{u.name}</p>
                <p className="text-xs text-slate-500">{u.title}</p>
              </div>
              <Badge variant={u.role === "admin" ? "cyan" : "slate"}>{u.role}</Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
