import React, { useState, useEffect, useRef } from "react";
import { Sv, Badge, Spin, Empty, SecHead, PriBadge, Avatar } from "../components/index.jsx";
import { IC, G, CB, B } from "../utils/designTokens.js";
import { fmtDate, fmtShort, fmtFull, uid, now, daysFrom } from "../utils/formatters.js";
import { ME } from "../utils/seedData.js";
import { runAI } from "../ai/aiService.js";
import { meetingAgent } from "../ai/agents/meetingAgent.js";
import MemoModal from "../modals/MemoModal.jsx";

export default function MeetingView({ state, setState, toast }) {
  const [sel, setSel] = useState(null);
  const [transcript, setTrans] = useState("");
  const [transing, setTransing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoad, setAiLoad] = useState(false);
  const [suggs, setSuggs] = useState([]);
  const [sugLoad, setSugLoad] = useState(false);
  const [tab, setTab] = useState("transcript");
  const [showMemo, setShowMemo] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [nw, setNw] = useState({ title: "", link: "", date: "" });
  const [dragItem, setDragItem] = useState(null);
  const [dropHover, setDropHover] = useState(null);
  const simRef = useRef(null);
  const drag = useRef(null);

  const workspaceId = state?.activeWorkspaceId || "default_workspace";
  const userId = state?.currentUser?.id || "default_user";

  const pick = (m) => { setSel(m); setTrans(m.transcript || ""); setAiResult(null); setSuggs([]); setTab("transcript"); };
  const activate = (m) => setState(prev => ({ ...prev, activeMeetingId: m.id }));

  const startTrans = () => {
    setTransing(true); setTrans("");
    const txt = "Alex: Let's kick off the product roadmap review. Q2 OKRs first. Sarah: Design sprint results are in — we tested 5 concepts with users. The AI assistant feature scored 8.2 NPS, highest ever. Marcus: Engineering can ship MVP in 6 weeks. Main challenge is real-time processing pipeline. Jin: I researched WebSocket architectures — serverless could keep costs very low at scale. Alex: Perfect. Calendar sync? Sarah: Users say it's the #1 request after AI features. Marcus: About 2 weeks work. Alex: Decision — AI assistant first, then calendar sync. Priya: Marketing angle is AI chief of staff positioning. Tested well in landing page experiments. Alex: That's our positioning. Action items: Marcus and Jin scope real-time pipeline by Friday. Sarah finalize AI assistant designs by Wednesday. Priya draft the new positioning copy by EOW.";
    let i = 0;
    simRef.current = setInterval(() => {
      if (i < txt.length) { setTrans(txt.slice(0, i + 5)); i += 5; }
      else { clearInterval(simRef.current); setTransing(false); if (sel) setState(prev => ({ ...prev, meetings: prev.meetings.map(m => m.id === sel.id ? { ...m, transcript: txt, status: "completed" } : m) })); }
    }, 20);
  };
  const stopTrans = () => { clearInterval(simRef.current); setTransing(false); };

  const analyze = async (t) => {
    const text = t || transcript; if (!text) return;
    setAiLoad(true); setTab("ai");
    try {
      const p = await meetingAgent.summarize(text, workspaceId, userId);
      setAiResult(p);
      if (p.actionItems?.length) {
        const ts = p.actionItems.map((a, i) => ({ id: `t_ai_${Date.now()}_${i}`, title: a.task || a.text, project: "Engineering", assignee: a.assignee || ME.name, priority: a.priority || "medium", status: "todo", due: daysFrom(7), tags: ["ai-extracted", "meeting"], source: "ai", createdAt: now() }));
        setState(prev => ({ ...prev, tasks: [...(prev.tasks || []), ...ts] }));
        toast(`${ts.length} action item${ts.length !== 1 ? "s" : ""} added to Task Board ✦`, "ai");
      }
    } catch { setAiResult({ error: "Analysis failed. Check API connection." }); }
    setAiLoad(false);
    generateSuggestions(t || transcript);
  };

  const generateSuggestions = async (text) => {
    if (!text) return; setSugLoad(true);
    try {
      const p = await runAI({
        task: "meeting_summary", // maps to llama-3.1-70b
        systemPrompt: `Startup productivity AI. Return ONLY valid JSON array.\nSuggest 4-5 strategic follow-up tasks.\nReturn: [{"title":"task","assignee":"name or empty","priority":"high|medium|low","reason":"why in 1 sentence"}]`,
        prompt: `Transcript: ${text.slice(0, 2000)}`,
        workspaceId,
        userId,
        parseJson: true
      });
      setSuggs(Array.isArray(p) ? p.map((s, i) => ({ ...s, id: `sg_${Date.now()}_${i}`, dismissed: false, approvedTo: null })) : []);
    } catch { setSuggs([]); }
    setSugLoad(false);
  };

  const approveSug = (sug, list) => {
    const item = { id: uid(), title: sug.title, desc: sug.reason || "", priority: sug.priority || "medium", due: null, assignee: list === "assigned" ? (sug.assignee || state.team[1]?.name || "") : "", tags: ["ai-suggestion"], source: "ai", completed: false, completedAt: null, createdAt: now() };
    setState(prev => ({ ...prev, todos: { ...prev.todos, [list]: [item, ...(prev.todos[list] || [])] } }));
    setSuggs(p => p.map(s => s.id === sug.id ? { ...s, dismissed: true, approvedTo: list } : s));
    toast(`"${sug.title.slice(0, 28)}" → ${list === "assigned" ? "Assigned" : "Personal"} ✦`, "ai");
  };

  const actionDragStart = (e, item) => { drag.current = item; setDragItem(item); e.dataTransfer.effectAllowed = "copy"; };
  const actionDragEnd = () => { setDragItem(null); setDropHover(null); drag.current = null; };
  const dropZoneOver = (e, zone) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; setDropHover(zone); };
  const dropZoneDrop = (e, zone) => {
    e.preventDefault(); setDropHover(null); setDragItem(null);
    if (!drag.current) return;
    const item = drag.current; drag.current = null;
    const newItem = { id: uid(), title: item.text || "Untitled", desc: "", priority: item.priority || "medium", due: null, assignee: zone === "assigned" ? (item.assignee || state.team[1]?.name || "") : "", tags: ["meeting", "ai-extracted"], source: "ai", completed: false, completedAt: null, createdAt: now() };
    setState(prev => ({ ...prev, todos: { ...prev.todos, [zone]: [newItem, ...(prev.todos[zone] || [])] } }));
    toast(`Added to ${zone === "assigned" ? "Assigned" : "Personal"} To-Do ✦`, "ai");
  };

  const addMtg = () => {
    if (!nw.title) return;
    const m = { id: uid(), ...nw, date: nw.date || daysFrom(0.04), participants: [ME.name], status: "upcoming", transcript: "", summary: "", actionItems: [], memo: null, personalNotes: [] };
    setState(prev => ({ ...prev, meetings: [m, ...(prev.meetings || [])] }));
    setNw({ title: "", link: "", date: "" }); setShowNew(false);
    toast("Meeting added", "success");
  };

  const saveMemo = (memo) => { if (!sel) return; setState(prev => ({ ...prev, meetings: prev.meetings.map(m => m.id === sel.id ? { ...m, memo } : m) })); };

  return (
    <div className="space-y-5">
      <SecHead title="Meeting Assistant" sub="Transcribe, analyze, generate memos, extract tasks"
        action={<button onClick={() => setShowNew(true)} className={B.primary}><Sv path={IC.plus} size={15} /> New Meeting</button>} />
      {showMemo && sel && <MemoModal meeting={sel} onClose={() => setShowMemo(false)} onSave={saveMemo} />}
      {showNew && (
        <div className={`${CB} border-cyan-500/20`}>
          <h3 className="font-semibold text-slate-200 mb-3 text-sm">Add Meeting</h3>
          <div className="grid grid-cols-3 gap-3">
            <input className="bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none" placeholder="Title…" value={nw.title} onChange={e => setNw(p => ({ ...p, title: e.target.value }))} />
            <input className="bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none" placeholder="Meeting link…" value={nw.link} onChange={e => setNw(p => ({ ...p, link: e.target.value }))} />
            <input type="datetime-local" className="bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none" value={nw.date} onChange={e => setNw(p => ({ ...p, date: e.target.value }))} />
          </div>
          <div className="flex gap-2 mt-3"><button onClick={addMtg} className={B.primary}>Add</button><button onClick={() => setShowNew(false)} className={B.ghost}>Cancel</button></div>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider px-1">All Meetings</p>
          {(state.meetings || []).map(m => (
            <div key={m.id} onClick={() => pick(m)} className={`${CB} cursor-pointer transition-all hover:border-white/10 ${sel?.id === m.id ? "border-cyan-500/30 bg-cyan-500/[0.04]" : ""}`}>
              <div className="flex items-start justify-between gap-2 mb-2"><h4 className="font-semibold text-slate-200 text-sm leading-tight">{m.title}</h4><Badge variant={m.status === "completed" ? "emerald" : "cyan"}>{m.status}</Badge></div>
              <div className="text-xs text-slate-500 mb-2">{fmtDate(m.date)}</div>
              <div className="flex items-center justify-between">
                <div className="flex -space-x-1.5">{(m.participants || []).slice(0, 3).map((p, i) => <Avatar key={i} initials={(p || "?").split(" ").map(n => n ? n[0] : "").join("")} size="xs" />)}</div>
                <div className="flex gap-1">{m.memo && <Badge variant="violet">📄</Badge>}{m.personalNotes?.length > 0 && <Badge variant="amber">📝{m.personalNotes.length}</Badge>}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-2">
          {sel ? (
            <div className={`${CB} space-y-4`}>
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="font-bold text-slate-200">{sel.title}</h3><p className="text-xs text-slate-500 mt-0.5">{fmtDate(sel.date)} · <a href={sel.link} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">Join</a></p></div>
                <div className="flex gap-2 flex-wrap flex-shrink-0">
                  {!transing ? <button onClick={startTrans} className={B.primary}><Sv path={IC.mic} size={13} />{transcript ? "Re-run" : "Transcribe"}</button> : <button onClick={stopTrans} className={B.danger}><Sv path={IC.stop} size={13} />Stop</button>}
                  {transcript && !aiLoad && <button onClick={() => analyze()} className={B.secondary}><Sv path={IC.ai} size={13} />Analyze</button>}
                  {sel.status !== "completed" && !state.activeMeetingId && <button onClick={() => activate(sel)} className={B.secondary}><Sv path={IC.notepad} size={13} />Live Notes</button>}
                  {sel.status === "completed" && <button onClick={() => setShowMemo(true)} className={B.success}><Sv path={IC.memo} size={13} />{sel.memo ? "View" : "Gen"} Memo</button>}
                </div>
              </div>
              <div className="flex gap-1 bg-white/[0.03] rounded-lg p-1">
                {["transcript", "ai", "actions", "notes"].map(t => (
                  <button key={t} onClick={() => setTab(t)} className={`flex-1 py-1.5 text-xs font-bold capitalize rounded-md transition-all ${tab === t ? "bg-cyan-500/20 text-cyan-400" : "text-slate-500 hover:text-slate-300"}`}>
                    {t === "ai" ? "AI Analysis" : t === "actions" ? `Actions${aiResult?.actionItems?.length ? ` (${aiResult.actionItems.length})` : ""}` : t === "notes" ? "My Notes" : "Transcript"}
                  </button>
                ))}
              </div>
              {tab === "transcript" && (
                <div className="min-h-52 max-h-72 overflow-y-auto">
                  {transing && <div className="flex items-center gap-2 text-xs text-red-400 mb-3 animate-pulse"><div className="w-2 h-2 rounded-full bg-red-500" />Live…</div>}
                  {transcript ? (
                    <div className="space-y-2.5">
                      {transcript.split(/(?<=[.!?])\s+/).filter(Boolean).map((line, i) => {
                        const m = line.match(/^([A-Za-z]+):/);
                        return m ? <div key={i} className="flex gap-2.5"><Avatar initials={m[1].slice(0, 2).toUpperCase()} size="xs" /><div><span className="text-xs font-bold text-cyan-400">{m[1]}</span><p className="text-sm text-slate-400 leading-relaxed">{line.replace(/^[A-Za-z]+:\s*/, "")}</p></div></div>
                          : <p key={i} className="text-sm text-slate-500 ml-9">{line}</p>;
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-600"><Sv path={IC.mic} size={26} cls="mx-auto mb-3 opacity-30" /><p className="text-sm mb-3">Click Transcribe, or paste here:</p><textarea className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-300 placeholder-slate-700 focus:outline-none resize-none" rows={5} placeholder="Paste transcript…" onChange={e => setTrans(e.target.value)} /></div>
                  )}
                </div>
              )}
              {tab === "ai" && (
                <div className="min-h-52 space-y-3">
                  {aiLoad ? <div className="flex flex-col items-center py-16 gap-3"><Spin size={32} /><p className="text-slate-500 text-sm">Analyzing with AI…</p></div>
                    : !aiResult ? <div className="py-12"><Empty icon="sparkle" title="No AI Analysis" sub="Click Analyze Meeting to generate summary, actions, and decisions." action={<button onClick={() => analyze(sel.transcript)} className={B.primary}><Sv path={IC.ai} size={13} />Analyze Meeting</button>} /></div>
                    : aiResult.error ? <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{aiResult.error}</div>
                    : (
                      <div className="space-y-3">
                        <div className={`p-4 rounded-xl ${G}`}><p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Summary</p><p className="text-sm text-slate-300 leading-relaxed">{aiResult.summary}</p></div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className={`p-3 rounded-xl ${G}`}><p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Key Points</p><ul className="space-y-1.5">{aiResult.keyPoints?.map((p, i) => <li key={i} className="flex gap-2 text-xs text-slate-400"><span className="text-cyan-500 font-bold">·</span>{p}</li>)}</ul></div>
                          <div className={`p-3 rounded-xl ${G}`}><p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Decisions</p><ul className="space-y-1.5">{aiResult.decisions?.map((d, i) => <li key={i} className="flex gap-2 text-xs text-slate-400"><Sv path={IC.check} size={11} cls="text-emerald-400 flex-shrink-0 mt-0.5" />{d}</li>)}</ul></div>
                        </div>
                        <button onClick={() => setShowMemo(true)} className={`${B.success} w-full justify-center`}><Sv path={IC.memo} size={13} />Generate Professional Memo</button>
                      </div>
                    )}
                </div>
              )}
              {tab === "actions" && (
                <div className="min-h-52 space-y-4">
                  {aiResult?.actionItems?.length ? (
                    <>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5"><Sv path={IC.drag} size={11} />Drag cards to drop zones, or use +Me / +Assign buttons</p>
                      <div className="space-y-2">
                        {aiResult.actionItems.map((item, i) => (
                          <div key={i} draggable onDragStart={e => actionDragStart(e, item)} onDragEnd={actionDragEnd}
                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-grab active:cursor-grabbing transition-all ${dragItem === item ? "opacity-50 scale-[0.98] border-cyan-500/40 bg-cyan-500/5" : "border-white/[0.07] hover:border-white/[0.12] hover:bg-white/[0.025]"}`}>
                            <Sv path={IC.drag} size={13} cls="text-slate-600 flex-shrink-0" />
                            <div className="flex-1 min-w-0"><p className="text-sm text-slate-200 font-medium">{item.text}</p><p className="text-xs text-slate-500 mt-0.5">→ {item.assignee || "Unassigned"}</p></div>
                            <PriBadge p={item.priority} />
                            <div className="flex gap-1 flex-shrink-0">
                              <button onClick={() => { const ni = { id: uid(), title: item.text, desc: "", priority: item.priority, due: null, assignee: "", tags: ["meeting", "ai-extracted"], source: "ai", completed: false, completedAt: null, createdAt: now() }; setState(prev => ({ ...prev, todos: { ...prev.todos, personal: [ni, ...prev.todos.personal] } })); toast("Added to Personal ✦", "ai"); }} className="text-xs text-violet-400 hover:text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 rounded-lg px-2 py-1 font-bold">+Me</button>
                              <button onClick={() => { const ni = { id: uid(), title: item.text, desc: "", priority: item.priority, due: null, assignee: item.assignee || state.team[1]?.name || "", tags: ["meeting", "ai-extracted"], source: "ai", completed: false, completedAt: null, createdAt: now() }; setState(prev => ({ ...prev, todos: { ...prev.todos, assigned: [ni, ...prev.todos.assigned] } })); toast(`Assigned ✦`, "ai"); }} className="text-xs text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded-lg px-2 py-1 font-bold">+Assign</button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {[{ z: "personal", l: "Add to Personal", c: "violet" }, { z: "assigned", l: "Assign Task", c: "amber" }].map(({ z, l, c }) => (
                          <div key={z} onDragOver={e => dropZoneOver(e, z)} onDragLeave={() => setDropHover(null)} onDrop={e => dropZoneDrop(e, z)}
                            className={`rounded-xl border-2 border-dashed p-5 flex flex-col items-center gap-2 transition-all duration-200 cursor-pointer ${dropHover === z ? `border-${c}-500/70 bg-${c}-500/10 scale-[1.02]` : `border-white/[0.08] hover:border-${c}-500/30 bg-white/[0.01]`}`}>
                            <span className={`text-xs font-bold text-${c}-${dropHover === z ? "400" : "600"} transition-colors`}>{l}</span>
                            {dropHover === z && <span className="text-[11px] text-slate-400">Release to drop!</span>}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : <Empty icon="tasks" title="No Actions Yet" sub="Run AI Analysis to extract action items." />}
                  {(suggs.filter(s => !s.dismissed).length > 0 || sugLoad) && (
                    <div className={`${G} rounded-xl p-4 border-violet-500/20 bg-violet-500/[0.03]`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2"><Sv path={IC.sparkle} size={14} cls="text-violet-400" /><h3 className="font-bold text-slate-200 text-sm">✦ AI Suggested Tasks</h3>{sugLoad && <Spin size={13} />}</div>
                        {!sugLoad && suggs.filter(s => !s.dismissed).length > 0 && <button onClick={() => suggs.filter(s => !s.dismissed).forEach(s => approveSug(s, "personal"))} className="text-xs text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-lg px-3 py-1.5 font-bold">Approve All</button>}
                      </div>
                      {suggs.filter(s => !s.dismissed).map(sug => (
                        <div key={sug.id} className="flex items-start gap-3 p-3 rounded-xl border border-violet-500/15 bg-white/[0.02] mb-2">
                          <Sv path={IC.sparkle} size={13} cls="text-violet-400 flex-shrink-0 mt-1" />
                          <div className="flex-1 min-w-0"><p className="text-sm text-slate-200 font-medium">{sug.title}</p>{sug.reason && <p className="text-xs text-slate-500 mt-0.5">{sug.reason}</p>}</div>
                          <div className="flex gap-1.5 flex-shrink-0">
                            <button onClick={() => approveSug(sug, "personal")} className="text-xs text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-lg px-2 py-1 font-bold">Mine</button>
                            <button onClick={() => approveSug(sug, "assigned")} className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2 py-1 font-bold">Assign</button>
                            <button onClick={() => setSuggs(p => p.map(s => s.id === sug.id ? { ...s, dismissed: true } : s))} className="text-slate-600 hover:text-red-400 p-1.5 rounded-lg"><Sv path={IC.x} size={12} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {tab === "notes" && (
                <div className="min-h-52">
                  {sel.personalNotes?.length ? <div className="space-y-2">{sel.personalNotes.map((n, i) => <div key={i} className={`flex gap-2.5 p-3 rounded-lg ${G} text-sm text-slate-400`}><span className="text-cyan-500">·</span>{n}</div>)}</div> : <Empty icon="notepad" title="No Personal Notes" sub="Use Live Notes popup during a meeting." />}
                </div>
              )}
            </div>
          ) : (
            <div className={`${CB} flex items-center justify-center min-h-80`}><Empty icon="meetings" title="Select a Meeting" sub="Choose a meeting to transcribe, analyze, and extract tasks." /></div>
          )}
        </div>
      </div>
    </div>
  );
}
