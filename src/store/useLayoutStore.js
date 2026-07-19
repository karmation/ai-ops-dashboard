// ══════════════════════════════════════════════════════════════════
// LAYOUT STORE — Zustand store for react-grid-layout widget layouts
// ══════════════════════════════════════════════════════════════════

import { create } from "zustand";
import { storage } from "../services/storage.js";
import { LS_LAYOUTS } from "../utils/constants.js";

// Default layout for the dashboard grid
// Each item: { i: widgetId, x, y, w, h, minW, minH, static? }
export const DEFAULT_LAYOUT_LG = [
  { i: "stats",       x: 0,  y: 0,  w: 12, h: 3,  minW: 6,  minH: 3  },
  { i: "schedule",    x: 0,  y: 3,  w: 8,  h: 5,  minW: 4,  minH: 4  },
  { i: "priority",    x: 8,  y: 3,  w: 4,  h: 5,  minW: 3,  minH: 4  },
  { i: "notes",       x: 0,  y: 8,  w: 12, h: 4,  minW: 4,  minH: 3  },
];

export const DEFAULT_LAYOUT_MD = [
  { i: "stats",       x: 0,  y: 0,  w: 10, h: 3,  minW: 5,  minH: 3  },
  { i: "schedule",    x: 0,  y: 3,  w: 6,  h: 5,  minW: 4,  minH: 4  },
  { i: "priority",    x: 6,  y: 3,  w: 4,  h: 5,  minW: 3,  minH: 4  },
  { i: "notes",       x: 0,  y: 8,  w: 10, h: 4,  minW: 4,  minH: 3  },
];

export const DEFAULT_LAYOUT_SM = [
  { i: "stats",       x: 0,  y: 0,  w: 6,  h: 4,  minW: 3,  minH: 3  },
  { i: "schedule",    x: 0,  y: 4,  w: 6,  h: 5,  minW: 3,  minH: 4  },
  { i: "priority",    x: 0,  y: 9,  w: 6,  h: 5,  minW: 3,  minH: 4  },
  { i: "notes",       x: 0,  y: 14, w: 6,  h: 4,  minW: 3,  minH: 3  },
];

// Profession-based layout presets
export const PROFESSION_LAYOUTS = {
  "Founder & CEO": {
    label: "Executive Dashboard",
    description: "Analytics-first with strategic insights",
    lg: DEFAULT_LAYOUT_LG,
  },
  "Lead Engineer": {
    label: "Engineering Dashboard",
    description: "Tasks and automation focused",
    lg: [
      { i: "stats",    x: 0, y: 0, w: 12, h: 3, minW: 6, minH: 3 },
      { i: "priority", x: 0, y: 3, w: 5,  h: 6, minW: 3, minH: 4 },
      { i: "schedule", x: 5, y: 3, w: 7,  h: 6, minW: 4, minH: 4 },
      { i: "notes",    x: 0, y: 9, w: 12, h: 4, minW: 4, minH: 3 },
    ],
  },
  "Backend Engineer": {
    label: "Engineering Dashboard",
    description: "Tasks and automation focused",
    lg: [
      { i: "stats",    x: 0, y: 0, w: 12, h: 3, minW: 6, minH: 3 },
      { i: "priority", x: 0, y: 3, w: 5,  h: 6, minW: 3, minH: 4 },
      { i: "schedule", x: 5, y: 3, w: 7,  h: 6, minW: 4, minH: 4 },
      { i: "notes",    x: 0, y: 9, w: 12, h: 4, minW: 4, minH: 3 },
    ],
  },
  "Head of Design": {
    label: "Design Dashboard",
    description: "Notes and to-dos first",
    lg: [
      { i: "stats",    x: 0,  y: 0, w: 12, h: 3, minW: 6, minH: 3 },
      { i: "notes",    x: 0,  y: 3, w: 6,  h: 6, minW: 4, minH: 4 },
      { i: "priority", x: 6,  y: 3, w: 6,  h: 6, minW: 3, minH: 4 },
      { i: "schedule", x: 0,  y: 9, w: 12, h: 4, minW: 4, minH: 3 },
    ],
  },
  "Growth Lead": {
    label: "Growth Dashboard",
    description: "KPIs and campaigns first",
    lg: DEFAULT_LAYOUT_LG,
  },
};

const WIDGET_REGISTRY = ["stats", "schedule", "priority", "notes"];

const useLayoutStore = create((set, get) => ({
  // layouts keyed by `${wsId}_${userId}`
  layouts: {},
  hiddenWidgets: {}, // keyed by same key, value is Set<widgetId>
  hasAppliedAI: {}, // tracks if AI layout was applied for this ws+user

  hydrate() {
    const saved = storage.get(LS_LAYOUTS, {});
    set({ layouts: saved.layouts || {}, hiddenWidgets: saved.hiddenWidgets || {}, hasAppliedAI: saved.hasAppliedAI || {} });
  },

  _key(wsId, userId) { return `${wsId}_${userId}`; },

  _persist(updates) {
    const next = { ...get().layouts, ...updates };
    set({ layouts: next });
    storage.set(LS_LAYOUTS, { layouts: next, hiddenWidgets: get().hiddenWidgets, hasAppliedAI: get().hasAppliedAI });
  },

  getLayout(wsId, userId, breakpoint = "lg") {
    const key = get()._key(wsId, userId);
    return get().layouts[key]?.[breakpoint] || (breakpoint === "lg" ? DEFAULT_LAYOUT_LG : breakpoint === "md" ? DEFAULT_LAYOUT_MD : DEFAULT_LAYOUT_SM);
  },

  saveLayout(wsId, userId, breakpoint, layout) {
    const key = get()._key(wsId, userId);
    const existing = get().layouts[key] || {};
    get()._persist({ [key]: { ...existing, [breakpoint]: layout } });
  },

  applyProfessionLayout(wsId, userId, profession) {
    const key = get()._key(wsId, userId);
    const preset = PROFESSION_LAYOUTS[profession];
    if (!preset) return false;
    const existing = get().layouts[key] || {};
    get()._persist({ [key]: { ...existing, lg: preset.lg } });
    // Mark as applied so we don't show banner again
    const newHasApplied = { ...get().hasAppliedAI, [key]: profession };
    set({ hasAppliedAI: newHasApplied });
    storage.set(LS_LAYOUTS, { layouts: get().layouts, hiddenWidgets: get().hiddenWidgets, hasAppliedAI: newHasApplied });
    return preset;
  },

  hasAppliedLayout(wsId, userId) {
    return !!get().hasAppliedAI[get()._key(wsId, userId)];
  },

  resetLayout(wsId, userId) {
    const key = get()._key(wsId, userId);
    const existing = get().layouts[key] || {};
    get()._persist({ [key]: { ...existing, lg: DEFAULT_LAYOUT_LG, md: DEFAULT_LAYOUT_MD, sm: DEFAULT_LAYOUT_SM } });
    const newHasApplied = { ...get().hasAppliedAI };
    delete newHasApplied[key];
    set({ hasAppliedAI: newHasApplied });
    storage.set(LS_LAYOUTS, { layouts: get().layouts, hiddenWidgets: get().hiddenWidgets, hasAppliedAI: newHasApplied });
  },

  setWidgetSize(wsId, userId, widgetId, sizeParams) {
    const key = get()._key(wsId, userId);
    const existing = get().layouts[key] || {};
    const lg = existing.lg || DEFAULT_LAYOUT_LG;
    const md = existing.md || DEFAULT_LAYOUT_MD;
    const sm = existing.sm || DEFAULT_LAYOUT_SM;
    
    // Update widths based on screen size presets if not provided, just update w
    const updateLayout = (layout) => layout.map(item => item.i === widgetId ? { ...item, w: sizeParams.w, h: sizeParams.h || item.h } : item);
    
    get()._persist({ [key]: { ...existing, lg: updateLayout(lg), md: updateLayout(md), sm: updateLayout(sm) } });
  },

  getHiddenWidgets(wsId, userId) {
    const key = get()._key(wsId, userId);
    return get().hiddenWidgets[key] || [];
  },

  toggleWidget(wsId, userId, widgetId) {
    const key = get()._key(wsId, userId);
    const current = get().hiddenWidgets[key] || [];
    const newHidden = current.includes(widgetId)
      ? current.filter(id => id !== widgetId)
      : [...current, widgetId];
    const newHiddenWidgets = { ...get().hiddenWidgets, [key]: newHidden };
    set({ hiddenWidgets: newHiddenWidgets });
    storage.set(LS_LAYOUTS, { layouts: get().layouts, hiddenWidgets: newHiddenWidgets, hasAppliedAI: get().hasAppliedAI });
  },

  WIDGET_REGISTRY,
}));

export default useLayoutStore;
