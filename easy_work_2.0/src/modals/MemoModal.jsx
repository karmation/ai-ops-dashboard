import React, { useState, useRef } from "react";
import { Sv, Spin, Empty } from "../components/index.jsx";
import { IC, G, CB, B } from "../utils/designTokens.js";
import { runAI } from "../ai/aiService.js";
import { fmtFull } from "../utils/formatters.js";
import { ME } from "../utils/seedData.js";

export default function MemoModal({ meeting, onClose, onSave }) {
  const [load, setLoad] = useState(false);
  const [memo, setMemo] = useState(meeting.memo || null);
  const [pdfTxt, setPdfTxt] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [tab, setTab] = useState("preview");
  const [dling, setDling] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef(null);

  const parsePdf = async (f) => {
    try {
      const b = await f.arrayBuffer();
      const lib = window.pdfjsLib;
      if (!lib) { setPdfTxt("[PDF.js unavailable]"); return; }
      lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const doc = await lib.getDocument({ data: b }).promise;
      let t = "";
      for (let p = 1; p <= Math.min(doc.numPages, 3); p++) {
        const pg = await doc.getPage(p);
        const c = await pg.getTextContent();
        t += c.items.map(i => i.str).join(" ") + "\n";
      }
      setPdfTxt(t.slice(0, 1800));
    } catch { setPdfTxt("[Parse failed]"); }
  };

  const gen = async () => {
    setLoad(true); setMemo(null);
    try {
      const ctx = pdfTxt ? `\nPDF TEMPLATE:\n${pdfTxt}` : "";
      const parsed = await runAI({
        task: "meeting_summary",
        systemPrompt: `Expert business memo writer. Return ONLY JSON.${ctx}`,
        prompt: `Memo for "${meeting.title}" (${fmtFull(meeting.date)}, ${(meeting.participants || []).join(", ")}).\nReturn: {"title":"Meeting Memo — ${meeting.title}","subtitle":"one-liner","date":"${fmtFull(meeting.date)}","participants":"${(meeting.participants || []).join(", ")}","executiveSummary":"2-3 sentences","keyPoints":["p1","p2","p3"],"decisions":["d1"],"actionItems":[{"task":"...","owner":"...","due":"..."}],"nextSteps":"paragraph","closingNote":"one sentence"}\nTranscript: ${meeting.transcript || "None"}`,
        parseJson: true
      });
      setMemo(parsed); onSave(parsed);
    } catch { setMemo({ error: "Could not generate. Check API connection." }); }
    setLoad(false);
  };

  const copy = () => {
    if (!memo || memo.error) return;
    const t = [memo.title, `Date: ${memo.date}`, `Participants: ${memo.participants}`, "", "SUMMARY", memo.executiveSummary, "", "KEY POINTS", ...(memo.keyPoints || []).map(p => `• ${p}`), "", "DECISIONS", ...(memo.decisions || []).map(d => `✓ ${d}`), "", "ACTION ITEMS", ...(memo.actionItems || []).map(a => `• ${a.task} — ${a.owner} — ${a.due}`)].join("\n");
    navigator.clipboard.writeText(t).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const dl = () => {
    setDling(true);
    const w = window.open("", "_blank");
    if (!w) { setDling(false); return; }
    w.document.write(`<!DOCTYPE html><html><head><title>${memo.title}</title><style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 48px;color:#1a202c;line-height:1.6}h1{font-size:26px;font-weight:700;margin-bottom:8px}hr{border:none;border-top:3px solid #0891b2;margin:20px 0}h2{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:#0891b2;margin:28px 0 12px;border-bottom:1px solid #e2e8f0;padding-bottom:6px}p{font-size:14px;color:#334155;margin-bottom:12px}ul{list-style:none}ul li{font-size:14px;color:#334155;padding:6px 0;border-bottom:1px solid #f1f5f9}table{width:100%;border-collapse:collapse;font-size:13px}th{background:#0891b2;color:#fff;padding:8px 12px;text-align:left}td{padding:8px 12px;border-bottom:1px solid #e2e8f0}</style></head><body><h1>${memo.title}</h1><p>${memo.date} · ${memo.participants}</p><hr/><h2>Executive Summary</h2><p>${memo.executiveSummary}</p><h2>Key Points</h2><ul>${(memo.keyPoints || []).map(p => `<li>• ${p}</li>`).join("")}</ul><h2>Decisions</h2><ul>${(memo.decisions || []).map(d => `<li>✓ ${d}</li>`).join("")}</ul><h2>Action Items</h2><table><thead><tr><th>Task</th><th>Owner</th><th>Due</th></tr></thead><tbody>${(memo.actionItems || []).map(a => `<tr><td>${a.task}</td><td>${a.owner}</td><td>${a.due}</td></tr>`).join("")}</tbody></table><h2>Next Steps</h2><p>${memo.nextSteps}</p></body></html>`);
    w.document.close(); w.focus();
    setTimeout(() => { w.print(); setDling(false); }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#0a0f1a] border border-white/[0.09] rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl shadow-black/80">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400"><Sv path={IC.memo} size={15} /></div>
            <div><h3 className="font-bold text-slate-100 text-sm">Meeting Memo</h3><p className="text-xs text-slate-500">{meeting.title}</p></div>
          </div>
          <div className="flex gap-2">
            {memo && !memo.error && <>
              <button onClick={copy} className={B.secondary}><Sv path={IC.copy} size={13} />{copied ? "Copied" : "Copy"}</button>
              <button onClick={dl} className={B.success} disabled={dling}>{dling ? <Spin size={13} /> : <Sv path={IC.download} size={13} />} PDF</button>
            </>}
            <button onClick={onClose} className={B.ghost}><Sv path={IC.x} size={15} /></button>
          </div>
        </div>
        {!memo && !load && (
          <div className="px-5 py-3 border-b border-white/[0.06] flex flex-wrap items-center gap-3">
            <div>
              <p className="text-xs text-slate-500 mb-1.5">Optional: upload PDF template</p>
              <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={async e => { const f = e.target.files[0]; if (!f) return; setPdfFile(f); await parsePdf(f); }} />
              <button onClick={() => fileRef.current?.click()} className={B.secondary}><Sv path={IC.upload} size={13} />{pdfFile ? pdfFile.name.slice(0, 18) + "…" : "Upload PDF"}</button>
            </div>
            <div className="flex-1" />
            <button onClick={gen} className={B.primary}><Sv path={IC.ai} size={13} />Generate Memo</button>
          </div>
        )}
        {memo && !memo.error && (
          <div className="flex gap-1 px-5 py-2 border-b border-white/[0.06]">
            {["preview", "raw"].map(t => <button key={t} onClick={() => setTab(t)} className={`px-4 py-1 rounded-lg text-xs font-bold capitalize transition-all ${tab === t ? "bg-cyan-500/20 text-cyan-400" : "text-slate-500 hover:text-slate-300"}`}>{t === "raw" ? "JSON" : t}</button>)}
            <div className="flex-1" />
            <button onClick={() => setMemo(null)} className={B.ghost}><Sv path={IC.edit} size={12} /> Regenerate</button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5">
          {load && <div className="flex flex-col items-center py-20 gap-3"><Spin size={36} /><p className="text-slate-500 text-sm">Generating memo with Claude AI…</p></div>}
          {!load && !memo && <Empty icon="memo" title="No Memo Yet" sub={pdfFile ? `Template ready. Click Generate.` : "Click Generate Memo, or upload a PDF template first."} action={<button onClick={gen} className={B.primary}><Sv path={IC.ai} size={13} />Generate</button>} />}
          {memo?.error && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{memo.error}</div>}
          {memo && !memo.error && tab === "preview" && (
            <div className="space-y-5">
              <div className="pb-4 border-b border-cyan-500/30">
                <p className="text-xs font-black tracking-[3px] text-cyan-500 uppercase mb-2">{ME.workspace} · Confidential</p>
                <h1 className="text-2xl font-bold text-slate-100">{memo.title}</h1>
                {memo.subtitle && <p className="text-slate-500 mt-1 text-sm">{memo.subtitle}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4 bg-white/[0.02] rounded-xl p-4">
                {[["Date", memo.date], ["Participants", memo.participants]].map(([l, v]) => <div key={l}><p className="text-xs text-slate-600 font-black uppercase tracking-wider mb-1">{l}</p><p className="text-sm text-slate-300">{v}</p></div>)}
              </div>
              {[
                { h: "Executive Summary", c: <p className="text-sm text-slate-400 leading-relaxed">{memo.executiveSummary}</p> },
                { h: "Key Points", c: <ul className="space-y-2">{(memo.keyPoints || []).map((p, i) => <li key={i} className="flex gap-2.5 text-sm text-slate-400"><Sv path={IC.chevR} size={12} cls="text-cyan-500 flex-shrink-0 mt-0.5" />{p}</li>)}</ul> },
                { h: "Decisions Made", c: <ul className="space-y-2">{(memo.decisions || []).map((d, i) => <li key={i} className="flex gap-2.5 text-sm text-slate-400"><Sv path={IC.check} size={12} cls="text-emerald-400 flex-shrink-0 mt-0.5" />{d}</li>)}</ul> },
                { h: "Action Items", c: <table className="w-full text-sm"><thead><tr className="bg-cyan-500/10">{["Task", "Owner", "Due"].map(h => <th key={h} className="text-left px-3 py-2 text-xs font-black text-cyan-400 uppercase tracking-wider">{h}</th>)}</tr></thead><tbody>{(memo.actionItems || []).map((a, i) => <tr key={i} className="border-b border-white/[0.04]"><td className="px-3 py-2.5 text-slate-300">{a.task}</td><td className="px-3 py-2.5 text-slate-400">{a.owner}</td><td className="px-3 py-2.5 text-slate-500 text-xs">{a.due}</td></tr>)}</tbody></table> },
                { h: "Next Steps", c: <p className="text-sm text-slate-400 leading-relaxed">{memo.nextSteps}</p> },
              ].map(s => <div key={s.h}><h2 className="text-xs font-black uppercase tracking-[2.5px] text-cyan-400 border-b border-white/[0.06] pb-2 mb-3">{s.h}</h2>{s.c}</div>)}
            </div>
          )}
          {memo && !memo.error && tab === "raw" && <pre className="text-xs text-slate-400 font-mono bg-white/[0.02] rounded-xl p-4 overflow-x-auto">{JSON.stringify(memo, null, 2)}</pre>}
        </div>
      </div>
    </div>
  );
}
