// Shared UI components — exported as a barrel

import React from "react";
import { IC } from "../utils/designTokens.js";

// ── SVG Icon Renderer ──────────────────────────────────────────────
export const Sv = ({ path, size = 18, cls = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={cls}>
    <path d={path} />
  </svg>
);

// ── Avatar ─────────────────────────────────────────────────────────
export const Avatar = ({ initials, size = "sm" }) => {
  const sz = { xs: "w-6 h-6 text-[10px]", sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-12 h-12 text-base" };
  const pal = [
    "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    "bg-violet-500/20 text-violet-300 border-violet-500/30",
    "bg-amber-500/20 text-amber-300 border-amber-500/30",
    "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    "bg-pink-500/20 text-pink-300 border-pink-500/30",
  ];
  const code = (initials || "?").charCodeAt(0) || 0;
  const c = pal[code % pal.length];
  return (
    <div className={`${sz[size]} ${c} border rounded-full flex items-center justify-center font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
};

// ── Badge ──────────────────────────────────────────────────────────
export const Badge = ({ children, variant = "default" }) => {
  const v = {
    default: "bg-white/[0.05] text-slate-400 border-white/[0.08]",
    cyan:    "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    violet:  "bg-violet-500/10 text-violet-400 border-violet-500/20",
    amber:   "bg-amber-500/10 text-amber-400 border-amber-500/20",
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    red:     "bg-red-500/10 text-red-400 border-red-500/20",
    pink:    "bg-pink-500/10 text-pink-400 border-pink-500/20",
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold border ${v[variant] || v.default}`}>
      {children}
    </span>
  );
};

// ── Spinner ────────────────────────────────────────────────────────
export const Spin = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className="animate-spin text-cyan-400 flex-shrink-0">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"
      strokeDasharray="60" strokeDashoffset="20" strokeLinecap="round" />
  </svg>
);

// ── Progress Bar ───────────────────────────────────────────────────
export const PBar = ({ value, max = 100, color = "cyan" }) => {
  const c = { cyan: "bg-cyan-500", violet: "bg-violet-500", amber: "bg-amber-500", emerald: "bg-emerald-500", red: "bg-red-500" };
  return (
    <div className="w-full bg-white/[0.05] rounded-full h-1">
      <div
        className={`${c[color] || c.cyan} h-1 rounded-full transition-all duration-700`}
        style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` }}
      />
    </div>
  );
};

// ── Empty State ────────────────────────────────────────────────────
export const Empty = ({ icon, title, sub, action }) => (
  <div className="flex flex-col items-center justify-center py-14 text-center">
    <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-center mb-3 text-slate-600">
      <Sv path={IC[icon] || IC.star} size={22} />
    </div>
    <p className="text-slate-400 font-semibold text-sm mb-1">{title}</p>
    <p className="text-slate-600 text-xs max-w-xs mb-4">{sub}</p>
    {action}
  </div>
);

// ── Section Header ─────────────────────────────────────────────────
export const SecHead = ({ title, sub, action }) => (
  <div className="flex items-start justify-between mb-5">
    <div>
      <h2 className="text-xl font-bold text-slate-100 tracking-tight">{title}</h2>
      {sub && <p className="text-sm text-slate-500 mt-0.5">{sub}</p>}
    </div>
    {action}
  </div>
);

// ── Priority Badge ─────────────────────────────────────────────────
export const PriBadge = ({ p }) => {
  const m = { high: { v: "red", l: "High" }, medium: { v: "amber", l: "Med" }, low: { v: "emerald", l: "Low" } };
  const { v, l } = m[p] || m.medium;
  return <Badge variant={v}>{l}</Badge>;
};

// ── Toast Container ────────────────────────────────────────────────
export const ToastContainer = ({ toasts }) => (
  <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
    {toasts.map(t => (
      <div key={t.id}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold shadow-2xl shadow-black/60 backdrop-blur-xl pointer-events-auto
          ${t.type === "success" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
            : t.type === "ai"   ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
            : t.type === "error"? "bg-red-500/15 border-red-500/30 text-red-300"
            : "bg-cyan-500/15 border-cyan-500/30 text-cyan-300"}`}
        style={{ filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.6))", animation: "slideUp 0.2s ease" }}>
        <Sv path={t.type === "success" ? IC.check : t.type === "ai" ? IC.sparkle : t.type === "error" ? IC.x : IC.zap} size={14} />
        {t.msg}
      </div>
    ))}
  </div>
);

// ── Workspace Color Map ────────────────────────────────────────────
export const WS_COLOR_HEX = {
  cyan: "#22d3ee", violet: "#a78bfa", amber: "#fbbf24", emerald: "#34d399", pink: "#f472b6",
};
