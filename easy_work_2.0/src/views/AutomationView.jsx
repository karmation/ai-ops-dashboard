import React from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

export default function AutomationView({ state }) {
  const automations = state.automations || [];
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Workflows & Automation" sub="Manage triggers and integrations" action={<button className={B.primary}><Sv path={IC.plus} size={14}/> New Workflow</button>} />
      
      {automations.length === 0 ? (
        <Empty icon="automation" title="No Automations" sub="Create your first workflow to save time." action={<button className={B.primary}><Sv path={IC.plus} size={14}/> Create Workflow</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {automations.map(a => (
            <div key={a.id} className={`${CB} flex flex-col`}>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center border border-violet-500/20">
                  <Sv path={IC.zap} size={16} />
                </div>
                <Badge variant={a.active ? "emerald" : "slate"}>{a.active ? "Active" : "Paused"}</Badge>
              </div>
              <h3 className="font-bold text-slate-200 mb-1">{a.title}</h3>
              <p className="text-xs text-slate-500 mb-4 flex-1">{a.description}</p>
              <div className="pt-4 border-t border-white/[0.05] flex justify-between items-center">
                <span className="text-xs text-slate-600 font-medium">{a.runs} runs</span>
                <button className={B.secondary}>Configure</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
