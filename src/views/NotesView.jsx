import React, { useState, useMemo } from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";

function TagBadge({ tag }) {
  const colors = { product:"cyan", vision:"violet", engineering:"amber", fundraising:"pink", design:"emerald" };
  const c = colors[tag] || "slate";
  const map = { cyan:"text-cyan-400 bg-cyan-500/10 border-cyan-500/20", violet:"text-violet-400 bg-violet-500/10 border-violet-500/20", amber:"text-amber-400 bg-amber-500/10 border-amber-500/20", pink:"text-pink-400 bg-pink-500/10 border-pink-500/20", emerald:"text-emerald-400 bg-emerald-500/10 border-emerald-500/20", slate:"text-slate-400 bg-slate-500/10 border-slate-500/20" };
  return <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 ${map[c]}`}>#{tag}</span>;
}

function NoteModal({ note, onSave, onClose }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState(note?.tags || []);
  const addTag = () => { const t = tagInput.trim().toLowerCase(); if (t && !tags.includes(t)) setTags(p => [...p, t]); setTagInput(""); };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-2xl bg-[#0d1525] border border-white/[0.09] rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-sm font-bold text-slate-200">{note ? "Edit Note" : "New Note"}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300"><Sv path={IC.x} size={16} /></button>
        </div>
        <div className="p-6 space-y-4">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Note title..." className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-base font-bold text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Write your note..." rows={7} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none leading-relaxed" />
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2">Tags</p>
            <div className="flex flex-wrap gap-2 mb-2">{tags.map(t => <button key={t} onClick={() => setTags(p => p.filter(x => x !== t))} className="flex items-center gap-1 text-[10px] font-bold border rounded-full px-2 py-0.5 text-cyan-400 bg-cyan-500/10 border-cyan-500/20 hover:opacity-70">#{t} <Sv path={IC.x} size={9} /></button>)}</div>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} placeholder="Add tag (Enter)" className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
              <button onClick={addTag} className={B.secondary + " text-xs py-2"}>Add</button>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07]">
          <button onClick={onClose} className={B.secondary}>Cancel</button>
          <button onClick={() => { if (title.trim()) { onSave({ title: title.trim(), content, tags }); onClose(); } }} className={B.primary} disabled={!title.trim()}><Sv path={IC.check} size={14} /> {note ? "Save Changes" : "Create Note"}</button>
        </div>
      </div>
    </div>
  );
}

export default function NotesView({ state, setState, toast }) {
  const notes = state.notes || [];
  const [search, setSearch] = useState("");
  const [selTag, setSelTag] = useState("");
  const [modal, setModal] = useState(null);
  const [viewing, setViewing] = useState(null);
  const allTags = useMemo(() => { const s = new Set(); notes.forEach(n => (n.tags || []).forEach(t => s.add(t))); return [...s]; }, [notes]);
  const filtered = useMemo(() => notes.filter(n => { const q = search.toLowerCase(); return (!q || n.title.toLowerCase().includes(q) || (n.content || "").toLowerCase().includes(q)) && (!selTag || (n.tags || []).includes(selTag)); }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [notes, search, selTag]);
  const handleCreate = (data) => { setState(p => ({ ...p, notes: [{ id: `n_${Date.now()}`, ...data, createdAt: new Date().toISOString(), meetingId: null }, ...(p.notes || [])] })); toast("Note created", "success"); };
  const handleEdit = (id, data) => { setState(p => ({ ...p, notes: (p.notes || []).map(n => n.id === id ? { ...n, ...data } : n) })); toast("Note updated", "success"); };
  const handleDelete = (id) => { setState(p => ({ ...p, notes: (p.notes || []).filter(n => n.id !== id) })); if (viewing?.id === id) setViewing(null); toast("Note deleted", "info"); };
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Notes & Docs" sub={`${notes.length} note${notes.length !== 1 ? "s" : ""} in workspace`} action={<button onClick={() => setModal("new")} className={B.primary}><Sv path={IC.plus} size={14} /> New Note</button>} />
      <div className="flex flex-col sm:flex-row gap-3">
        <div className={`flex-1 flex items-center gap-2 ${G} rounded-xl px-3 py-2.5`}>
          <Sv path={IC.search} size={14} cls="text-slate-500 flex-shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes..." className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none" />
          {search && <button onClick={() => setSearch("")}><Sv path={IC.x} size={12} cls="text-slate-600 hover:text-slate-400" /></button>}
        </div>
        {allTags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setSelTag("")} className={`text-xs font-bold px-3 py-2 rounded-xl border transition-all ${!selTag ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/25" : "bg-white/[0.03] text-slate-500 border-white/[0.07] hover:text-slate-300"}`}>All</button>
            {allTags.map(t => <button key={t} onClick={() => setSelTag(s => s === t ? "" : t)} className={`text-xs font-bold px-3 py-2 rounded-xl border transition-all ${selTag === t ? "bg-violet-500/15 text-violet-400 border-violet-500/25" : "bg-white/[0.03] text-slate-500 border-white/[0.07] hover:text-slate-300"}`}>#{t}</button>)}
          </div>
        )}
      </div>
      {filtered.length === 0 ? (
        <Empty icon="notes" title="No Notes Found" sub={search || selTag ? "Try different filters." : "Start building your workspace knowledge base."} action={!search && !selTag && <button onClick={() => setModal("new")} className={B.primary}><Sv path={IC.plus} size={14} /> New Note</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(note => (
            <div key={note.id} className={`${CB} flex flex-col cursor-pointer hover:border-white/[0.15] transition-all duration-200 group`} onClick={() => setViewing(note)}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0"><Sv path={IC.notes} size={14} cls="text-violet-400" /></div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={e => { e.stopPropagation(); setModal(note); }} className="p-1.5 rounded-lg hover:bg-white/[0.05] text-slate-600 hover:text-slate-300"><Sv path={IC.edit} size={13} /></button>
                  <button onClick={e => { e.stopPropagation(); handleDelete(note.id); }} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400"><Sv path={IC.trash} size={13} /></button>
                </div>
              </div>
              <h3 className="font-bold text-slate-200 mb-2 line-clamp-1">{note.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed flex-1 line-clamp-3 mb-3">{note.content}</p>
              <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/[0.05]">
                <div className="flex flex-wrap gap-1">{(note.tags || []).slice(0, 2).map(t => <TagBadge key={t} tag={t} />)}{(note.tags || []).length > 2 && <span className="text-[10px] text-slate-600">+{note.tags.length - 2}</span>}</div>
                {note.meetingId && <span className="flex items-center gap-1 text-[10px] text-cyan-500 font-semibold"><Sv path={IC.meetings} size={10} /> Meeting</span>}
              </div>
            </div>
          ))}
        </div>
      )}
      {viewing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={() => setViewing(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-2xl bg-[#0d1525] border border-white/[0.09] rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
              <div className="flex flex-wrap gap-2">{(viewing.tags || []).map(t => <TagBadge key={t} tag={t} />)}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setModal(viewing); setViewing(null); }} className={B.ghost + " text-xs"}><Sv path={IC.edit} size={13} /> Edit</button>
                <button onClick={() => setViewing(null)} className="text-slate-500 hover:text-slate-300"><Sv path={IC.x} size={16} /></button>
              </div>
            </div>
            <div className="p-6"><h2 className="text-xl font-black text-slate-100 mb-4">{viewing.title}</h2><p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{viewing.content}</p></div>
          </div>
        </div>
      )}
      {modal && <NoteModal note={modal === "new" ? null : modal} onSave={data => modal === "new" ? handleCreate(data) : handleEdit(modal.id, data)} onClose={() => setModal(null)} />}
    </div>
  );
}
