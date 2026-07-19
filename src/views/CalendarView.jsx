import React, { useState, useMemo } from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const COLORS = ["cyan","violet","amber","emerald","pink"];
const colorMap = { cyan:"text-cyan-400 bg-cyan-500/10 border-cyan-500/20", violet:"text-violet-400 bg-violet-500/10 border-violet-500/20", amber:"text-amber-400 bg-amber-500/10 border-amber-500/20", emerald:"text-emerald-400 bg-emerald-500/10 border-emerald-500/20", pink:"text-pink-400 bg-pink-500/10 border-pink-500/20" };
const dotMap = { cyan:"bg-cyan-400", violet:"bg-violet-400", amber:"bg-amber-400", emerald:"bg-emerald-400", pink:"bg-pink-400" };

function EventModal({ event, onSave, onClose }) {
  const [title, setTitle] = useState(event?.title || "");
  const [date, setDate] = useState(event?.date?.slice(0,10) || new Date().toISOString().slice(0,10));
  const [time, setTime] = useState(event?.time || "09:00");
  const [color, setColor] = useState(event?.color || "cyan");
  const [desc, setDesc] = useState(event?.desc || "");
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-md bg-[#0d1525] border border-white/[0.09] rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-sm font-bold text-slate-200">{event ? "Edit Event" : "New Event"}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300"><Sv path={IC.x} size={16} /></button>
        </div>
        <div className="p-6 space-y-4">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Event title..." className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm font-bold text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
          <div className="grid grid-cols-2 gap-3">
            <div><p className="text-xs text-slate-500 mb-1 font-semibold">Date</p><input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50" /></div>
            <div><p className="text-xs text-slate-500 mb-1 font-semibold">Time</p><input type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50" /></div>
          </div>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description (optional)..." rows={3} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none" />
          <div><p className="text-xs text-slate-500 mb-2 font-semibold">Color</p>
            <div className="flex gap-2">{COLORS.map(c => <button key={c} onClick={() => setColor(c)} className={`w-7 h-7 rounded-full border-2 transition-all ${dotMap[c].replace("bg-","bg-")} ${color === c ? "border-white scale-110" : "border-transparent opacity-60 hover:opacity-100"}`} />)}</div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07]">
          <button onClick={onClose} className={B.secondary}>Cancel</button>
          <button onClick={() => { if (title.trim()) { onSave({ title: title.trim(), date, time, color, desc }); onClose(); } }} className={B.primary} disabled={!title.trim()}><Sv path={IC.check} size={14} /> {event ? "Save" : "Create"}</button>
        </div>
      </div>
    </div>
  );
}

export default function CalendarView({ state, setState, toast }) {
  const today = new Date();
  const [cur, setCur] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [view, setView] = useState("month");
  const [modal, setModal] = useState(null);

  const events = state.calendarEvents || [];

  const firstDay = new Date(cur.y, cur.m, 1).getDay();
  const daysInMonth = new Date(cur.y, cur.m + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) => i < firstDay ? null : i - firstDay + 1);

  const eventsOnDay = (d) => {
    if (!d) return [];
    const dateStr = `${cur.y}-${String(cur.m + 1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    return events.filter(e => e.date === dateStr);
  };

  const upcoming = useMemo(() => {
    const now = new Date().toISOString().slice(0,10);
    return [...events].filter(e => e.date >= now).sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0,8);
  }, [events]);

  const prevMonth = () => setCur(p => p.m === 0 ? { y: p.y - 1, m: 11 } : { ...p, m: p.m - 1 });
  const nextMonth = () => setCur(p => p.m === 11 ? { y: p.y + 1, m: 0 } : { ...p, m: p.m + 1 });

  const handleCreate = (data) => { setState(p => ({ ...p, calendarEvents: [{ id: `ev_${Date.now()}`, ...data }, ...(p.calendarEvents || [])] })); toast("Event created", "success"); };
  const handleEdit = (id, data) => { setState(p => ({ ...p, calendarEvents: (p.calendarEvents || []).map(e => e.id === id ? { ...e, ...data } : e) })); toast("Event updated", "success"); };
  const handleDelete = (id) => { setState(p => ({ ...p, calendarEvents: (p.calendarEvents || []).filter(e => e.id !== id) })); toast("Event removed", "info"); };

  const isToday = (d) => d && cur.y === today.getFullYear() && cur.m === today.getMonth() && d === today.getDate();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <SecHead title="Calendar" sub="Schedule, events, and upcoming commitments"
        action={<button onClick={() => setModal("new")} className={B.primary}><Sv path={IC.plus} size={14} /> Schedule Event</button>} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className={`${CB} lg:col-span-2`}>
          {/* Nav */}
          <div className="flex items-center justify-between mb-6">
            <button onClick={prevMonth} className={B.secondary + " px-3 py-2"}><Sv path={IC.chevR} size={14} cls="rotate-180" /></button>
            <h2 className="text-sm font-black text-slate-200">{MONTHS[cur.m]} {cur.y}</h2>
            <button onClick={nextMonth} className={B.secondary + " px-3 py-2"}><Sv path={IC.chevR} size={14} /></button>
          </div>
          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-600 py-1">{d}</div>)}
          </div>
          {/* Cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              const dayEvs = eventsOnDay(d);
              return (
                <div key={i} className={`min-h-[60px] rounded-xl p-1.5 cursor-pointer transition-all ${d ? "hover:bg-white/[0.04]" : ""} ${isToday(d) ? "bg-cyan-500/10 border border-cyan-500/20" : ""}`}
                  onClick={() => d && setModal({ date: `${cur.y}-${String(cur.m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}` })}>
                  {d && <>
                    <span className={`text-xs font-bold ${isToday(d) ? "text-cyan-400" : "text-slate-500"}`}>{d}</span>
                    <div className="space-y-0.5 mt-1">
                      {dayEvs.slice(0,2).map(ev => (
                        <div key={ev.id} className={`text-[9px] font-bold rounded px-1 py-0.5 truncate ${colorMap[ev.color] || colorMap.cyan}`} onClick={e => { e.stopPropagation(); setModal(ev); }}>{ev.title}</div>
                      ))}
                      {dayEvs.length > 2 && <span className="text-[9px] text-slate-600">+{dayEvs.length - 2}</span>}
                    </div>
                  </>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Upcoming Events</h3>
          {upcoming.length === 0 ? (
            <div className={`${CB} text-center`}><Empty icon="calendar" title="No upcoming events" sub="Schedule your first event." /></div>
          ) : (
            <div className="space-y-2">
              {upcoming.map(ev => (
                <div key={ev.id} className={`${CB} flex items-start gap-3 p-4 cursor-pointer hover:border-white/[0.12] transition-all group`} onClick={() => setModal(ev)}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${dotMap[ev.color] || dotMap.cyan}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-200 truncate">{ev.title}</p>
                    <p className="text-[10px] text-slate-500">{ev.date} · {ev.time}</p>
                    {ev.desc && <p className="text-[10px] text-slate-600 mt-0.5 truncate">{ev.desc}</p>}
                  </div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(ev.id); }} className="opacity-0 group-hover:opacity-100 text-slate-700 hover:text-red-400 transition-all p-1"><Sv path={IC.trash} size={12} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modal && (
        <EventModal
          event={modal === "new" || (typeof modal === "object" && modal.date && !modal.id) ? null : (modal === "new" ? null : modal)}
          onSave={data => {
            const base = typeof modal === "object" && modal.date && !modal.id ? { ...data, date: modal.date } : data;
            modal?.id ? handleEdit(modal.id, base) : handleCreate(base);
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
