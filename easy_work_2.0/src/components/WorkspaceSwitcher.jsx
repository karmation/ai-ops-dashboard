import React, { useState } from "react";
import { Sv } from "./index.jsx";
import { IC } from "../utils/designTokens.js";

export default function WorkspaceSwitcher({ wsRegistry, currentWs, currentUser, onSwitch, onNew }) {
  const [open, setOpen] = useState(false);
  const userWs = wsRegistry.filter(w => w.members.includes(currentUser.id));
  
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] transition-all text-left">
        <div className="w-6 h-6 rounded border border-white/10 flex items-center justify-center flex-shrink-0 text-[10px] font-bold" style={{ backgroundColor: `${currentWs?.color === "cyan" ? "#22d3ee20" : "#a78bfa20"}`, color: currentWs?.color === "cyan" ? "#22d3ee" : "#a78bfa" }}>
          {currentWs?.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-200 truncate">{currentWs?.name}</p>
        </div>
        <Sv path={IC.chevD} size={12} cls={`text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      
      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#0a0f1a] border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="p-1">
            <p className="px-2 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Your Workspaces</p>
            {userWs.map(ws => (
              <button key={ws.id} onClick={() => { onSwitch(ws.id); setOpen(false); }} className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left transition-all ${ws.id === currentWs.id ? "bg-cyan-500/10 text-cyan-400" : "hover:bg-white/[0.04] text-slate-300"}`}>
                <span className="w-2 h-2 rounded-full" style={{ background: ws.color === "cyan" ? "#22d3ee" : "#a78bfa" }} />
                <span className="text-xs font-medium truncate">{ws.name}</span>
                {ws.id === currentWs.id && <Sv path={IC.check} size={10} cls="ml-auto flex-shrink-0" />}
              </button>
            ))}
          </div>
          <div className="p-1 border-t border-white/10">
            <button onClick={() => { onNew(); setOpen(false); }} className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition-all">
              <Sv path={IC.plus} size={12} /> New Workspace
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
