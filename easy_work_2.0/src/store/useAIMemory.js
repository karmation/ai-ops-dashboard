// ══════════════════════════════════════════════════════════════════
// AI MEMORY STORE — Per-workspace AI memory system
// ══════════════════════════════════════════════════════════════════

import { create } from "zustand";
import { storage } from "../services/storage.js";
import { LS_MEMORY } from "../utils/constants.js";

const EMPTY_MEMORY = () => ({
  decisions:       [],
  recurringTopics: [],
  teamPatterns:    [],
  priorities:      [],
  blockers:        [],
  lastUpdated:     null,
});

const useAIMemory = create((set, get) => ({
  memories: {}, // keyed by wsId

  hydrate() {
    const saved = storage.get(LS_MEMORY, {});
    set({ memories: saved });
  },

  getMemory(wsId) {
    return get().memories[wsId] || EMPTY_MEMORY();
  },

  updateMemory(wsId, updates) {
    const current = get().memories[wsId] || EMPTY_MEMORY();
    const updated = { ...current, ...updates, lastUpdated: new Date().toISOString() };
    const newMemories = { ...get().memories, [wsId]: updated };
    set({ memories: newMemories });
    storage.set(LS_MEMORY, newMemories);
  },

  addDecision(wsId, decision) {
    const mem = get().getMemory(wsId);
    get().updateMemory(wsId, {
      decisions: [{ id: `d_${Date.now()}`, text: decision, addedAt: new Date().toISOString() }, ...mem.decisions].slice(0, 50),
    });
  },

  addBlocker(wsId, blocker) {
    const mem = get().getMemory(wsId);
    get().updateMemory(wsId, {
      blockers: [{ id: `b_${Date.now()}`, text: blocker, addedAt: new Date().toISOString(), resolved: false }, ...mem.blockers].slice(0, 30),
    });
  },

  addPriority(wsId, priority) {
    const mem = get().getMemory(wsId);
    get().updateMemory(wsId, {
      priorities: [{ id: `p_${Date.now()}`, text: priority, addedAt: new Date().toISOString() }, ...mem.priorities].slice(0, 20),
    });
  },

  resolveBlocker(wsId, blockerId) {
    const mem = get().getMemory(wsId);
    get().updateMemory(wsId, {
      blockers: mem.blockers.map(b => b.id === blockerId ? { ...b, resolved: true } : b),
    });
  },

  extractFromTranscript(wsId, transcript, aiResult) {
    // Extract decisions from AI analysis
    if (aiResult?.decisions?.length) {
      aiResult.decisions.forEach(d => {
        const mem = get().getMemory(wsId);
        const newDecisions = [{ id: `d_${Date.now()}_${Math.random().toString(36).slice(2)}`, text: d, addedAt: new Date().toISOString() }, ...mem.decisions].slice(0, 50);
        get().updateMemory(wsId, { decisions: newDecisions });
      });
    }
    // Extract topics
    const topicKeywords = ["bug", "blocker", "issue", "problem", "broken", "failed", "delay", "risk"];
    const foundTopics = topicKeywords.filter(kw => transcript.toLowerCase().includes(kw));
    if (foundTopics.length) {
      const mem = get().getMemory(wsId);
      const existing = mem.recurringTopics.map(t => t.text);
      foundTopics.forEach(topic => {
        if (!existing.includes(topic)) {
          const newTopics = [{ id: `t_${Date.now()}`, text: topic, count: 1, firstSeen: new Date().toISOString() }, ...mem.recurringTopics].slice(0, 20);
          get().updateMemory(wsId, { recurringTopics: newTopics });
        } else {
          get().updateMemory(wsId, {
            recurringTopics: mem.recurringTopics.map(t => t.text === topic ? { ...t, count: (t.count || 1) + 1 } : t),
          });
        }
      });
    }
  },

  clearMemory(wsId) {
    const newMemories = { ...get().memories, [wsId]: EMPTY_MEMORY() };
    set({ memories: newMemories });
    storage.set(LS_MEMORY, newMemories);
  },
}));

export default useAIMemory;
