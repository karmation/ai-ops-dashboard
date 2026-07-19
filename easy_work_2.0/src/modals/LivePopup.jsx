import React, { useState } from "react";
import { Sv } from "../components/index.jsx";
import { IC } from "../utils/designTokens.js";

export default function LivePopup({ meeting, notes, onSave, onEnd }) {
  const [txt, setTxt] = useState("");
  const [min, setMin] = useState(false);
  const save = () => { const t=txt.trim(); if(!t)return; onSave(t); setTxt(""); };
  if (!meeting) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50" style={{width:min?"192px":"300px",filter:"drop-shadow(0 20px 48px rgba(0,0,0,0.8))"}}>
      <div className="bg-[#0c1220]/97 border border-cyan-500/20 rounded-2xl overflow-hidden backdrop-blur-2xl">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-gradient-to-r from-cyan-500/[0.07] to-transparent">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2 w-2 flex-shrink-0"><span className="animate-ping absolute h-full w-full rounded-full bg-red-400 opacity-75"/><span className="relative h-2 w-2 rounded-full bg-red-500"/></span>
            <span className="text-xs font-bold text-cyan-400 truncate">{min?"Live Notes":meeting.title}</span>
          </div>
          <div className="flex gap-0.5">
            <button onClick={()=>setMin(m=>!m)} className="text-slate-500 hover:text-slate-300 p-1"><Sv path={min?IC.plus:IC.chevD} size={12}/></button>
            <button onClick={onEnd} className="text-slate-600 hover:text-red-400 p-1"><Sv path={IC.x} size={12}/></button>
          </div>
        </div>
        {!min && (
          <div className="p-3 space-y-2">
            {notes.length>0 && <div className="max-h-28 overflow-y-auto space-y-1">{notes.map((n,i)=><div key={i} className="flex gap-2 text-xs text-slate-400 bg-white/[0.03] rounded-lg px-2.5 py-1.5"><span className="text-cyan-500">·</span>{n}</div>)}</div>}
            <textarea rows={2} value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();save();}}} placeholder="Quick note… ↵ save" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-slate-300 placeholder-slate-700 focus:outline-none focus:border-cyan-500/40 resize-none"/>
            <button onClick={save} className="w-full bg-cyan-500/12 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-xl py-1.5 text-xs font-bold transition-all">Save Note</button>
          </div>
        )}
      </div>
    </div>
  );
}
