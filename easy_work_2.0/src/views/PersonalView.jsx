import React from "react";
import { Sv, SecHead, Empty, Badge } from "../components/index.jsx";
import { IC, CB, B, G } from "../utils/designTokens.js";

export default function PersonalView({ state }) {
  const p = state.personalAnalytics || {};
  const wb = p.wellbeingScore || 85;
  const bo = p.burnoutScore || 12;

  // Simple stroke dasharray calc for CSS circular rings
  const circ = 2 * Math.PI * 36;
  const wbDash = (wb / 100) * circ;
  const boDash = (bo / 100) * circ;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="My Analytics" sub="Your personal performance and wellbeing metrics" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Wellbeing Score - Premium UI */}
        <div className={`${CB} flex items-center gap-6 p-6`}>
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/[0.03]" />
              <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent"
                strokeDasharray={`${wbDash} ${circ}`} strokeLinecap="round" className="text-pink-500 drop-shadow-[0_0_12px_rgba(236,72,153,0.6)]" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-100">{wb}</span>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-200 mb-1 flex items-center gap-2"><Sv path={IC.heart} size={14} cls="text-pink-400"/> Wellbeing Score</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">Based on meeting load, task volume, and completion velocity.</p>
            <Badge variant="pink">Excellent Condition</Badge>
          </div>
        </div>

        {/* Burnout Risk - Premium UI */}
        <div className={`${CB} flex items-center gap-6 p-6`}>
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/[0.03]" />
              <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent"
                strokeDasharray={`${boDash} ${circ}`} strokeLinecap="round" className="text-amber-500 drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-100">{bo}%</span>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-200 mb-1 flex items-center gap-2"><Sv path={IC.alert} size={14} cls="text-amber-400"/> Burnout Risk</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">Meeting fatigue and task overload indicators are low.</p>
            <Badge variant="amber">Healthy Limits</Badge>
          </div>
        </div>

        {/* Focus Time Tracking */}
        <div className={`${CB} md:col-span-2 p-6`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-200 flex items-center gap-2"><Sv path={IC.clock} size={14} cls="text-cyan-400"/> Focus Time (Weekly)</h3>
            <Badge variant="cyan">32h Estimated</Badge>
          </div>
          
          <div className="space-y-4">
            {/* CSS Bar Chart Simulation */}
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, i) => {
               const val = [60, 80, 40, 90, 50][i];
               return (
                 <div key={day} className="flex items-center gap-4">
                   <span className="w-8 text-xs font-bold text-slate-500">{day}</span>
                   <div className="flex-1 h-3 bg-white/[0.03] rounded-full overflow-hidden">
                     <div className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full" style={{ width: `${val}%` }} />
                   </div>
                   <span className="w-8 text-xs text-slate-400 text-right">{val}%</span>
                 </div>
               )
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
