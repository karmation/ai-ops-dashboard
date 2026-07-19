import React from "react";
import { Sv, SecHead, Empty } from "../components/index.jsx";
import { IC, B } from "../utils/designTokens.js";

export default function CalendarView() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto h-full flex flex-col">
      <SecHead title="Calendar" sub="Schedule and upcoming events" action={<button className={B.primary}><Sv path={IC.plus} size={14}/> Schedule</button>} />
      <div className="flex-1 border border-white/[0.05] rounded-2xl bg-white/[0.02] flex items-center justify-center">
        <Empty icon="calendar" title="Calendar Sync Needed" sub="Connect Google Calendar or Outlook to view your schedule." />
      </div>
    </div>
  );
}
