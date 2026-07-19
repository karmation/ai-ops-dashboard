import React from "react";
import { Sv, SecHead, Empty } from "../components/index.jsx";
import { IC, CB, B } from "../utils/designTokens.js";

export default function AnalyticsView() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SecHead title="Workspace Analytics" sub="Team velocity, task completion, and trends" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`${CB} h-64 flex items-center justify-center`}><Empty icon="analytics" title="Velocity Chart" sub="Insufficient data" /></div>
        <div className={`${CB} h-64 flex items-center justify-center`}><Empty icon="trend" title="Completion Trends" sub="Insufficient data" /></div>
        <div className={`${CB} h-64 flex items-center justify-center lg:col-span-2`}><Empty icon="star" title="AI Performance Insights" sub="Generating insights..." /></div>
      </div>
    </div>
  );
}
