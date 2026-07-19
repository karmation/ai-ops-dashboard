import React from "react";
import { Sv } from "../components/index.jsx";
import { IC, G } from "../utils/designTokens.js";

export default function PostMtgModal({ meeting, notes, onDecision }) {
  if (!notes?.length) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm">
      <div className={`${G} border-white/10 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl shadow-black/70`}>
        <h3 className="font-bold text-slate-100 mb-1">Meeting Ended</h3>
        <p className="text-xs text-slate-500 mb-4">{notes.length} personal notes — what would you like to do?</p>
        <div className="bg-white/[0.03] rounded-xl p-3 mb-5 max-h-24 overflow-y-auto space-y-1.5">{notes.map((n,i)=><div key={i} className="flex gap-2 text-xs text-slate-400"><span className="text-cyan-500">·</span>{n}</div>)}</div>
        <div className="space-y-2">
          {[{id:"include",icon:IC.merge,label:"Include in AI analysis",sub:"Merge into transcript",cls:"border-cyan-500/20 bg-cyan-500/[0.07] text-cyan-400"},{id:"private",icon:IC.eye,label:"Keep as private notes",sub:"Save, don't share",cls:"border-white/[0.08] bg-white/[0.03] text-slate-300"},{id:"discard",icon:IC.trash,label:"Discard",sub:"Delete permanently",cls:"border-red-500/15 bg-red-500/[0.05] text-red-400"}].map(o=>(
            <button key={o.id} onClick={()=>onDecision(o.id)} className={`w-full border rounded-xl p-3 text-sm font-semibold transition-all text-left flex items-start gap-3 ${o.cls}`}>
              <Sv path={o.icon} size={14} cls="flex-shrink-0 mt-0.5"/><div><div>{o.label}</div><div className="text-xs font-normal opacity-60 mt-0.5">{o.sub}</div></div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
