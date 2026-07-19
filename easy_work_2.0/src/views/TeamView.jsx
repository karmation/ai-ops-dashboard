import React from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

export default function TeamView({ state }) {
  const team = state.team || [];
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Team Directory" sub="Workspace members and performance" action={<button className={B.primary}><Sv path={IC.plus} size={14}/> Invite</button>} />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {team.map(m => (
          <div key={m.id} className={CB}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-lg font-bold text-cyan-400">
                {m.avatar}
              </div>
              <div>
                <p className="font-bold text-slate-200">{m.name}</p>
                <p className="text-xs text-slate-500">{m.role}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Productivity</span>
                <span className="text-cyan-400 font-bold">{m.productivity}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/[0.05] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full" style={{ width: `${m.productivity}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
