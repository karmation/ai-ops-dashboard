import React, { useState } from "react";
import { Sv } from "../components/index.jsx";
import { IC, B } from "../utils/designTokens.js";

export default function NewWorkspaceModal({ currentUser, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [color, setColor] = useState("cyan");
  const COLORS = ["cyan","violet","amber","emerald","pink"];
  const DOT_CLR = { cyan:"#22d3ee", violet:"#a78bfa", amber:"#fbbf24", emerald:"#34d399", pink:"#f472b6" };
  const submit = () => { if (!name.trim()) return; onCreate({ name:name.trim(), desc:desc.trim(), color }); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="bg-[#0a0f1a] border border-white/[0.09] rounded-2xl w-full max-w-md shadow-2xl shadow-black/80">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400"><Sv path={IC.workspace} size={15}/></div>
            <h3 className="font-bold text-slate-100 text-sm">New Workspace</h3>
          </div>
          <button onClick={onClose} className={B.ghost}><Sv path={IC.x} size={15}/></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1.5 block">Workspace Name</label>
            <input autoFocus value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="e.g. SideProject X" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40"/>
          </div>
          <div>
            <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1.5 block">Description</label>
            <input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Short description (optional)" className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40"/>
          </div>
          <div>
            <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 block">Accent Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full border-2 transition-all ${color===c?"border-white scale-110":"border-transparent opacity-60 hover:opacity-100"}`} style={{background:DOT_CLR[c]}}/>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={submit} disabled={!name.trim()} className={B.primary}><Sv path={IC.plus} size={13}/>Create Workspace</button>
            <button onClick={onClose} className={B.ghost}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
