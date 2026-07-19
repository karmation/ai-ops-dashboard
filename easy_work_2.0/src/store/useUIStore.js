// ══════════════════════════════════════════════════════════════════
// UI STORE — Zustand store for UI state (view, panels, modals)
// ══════════════════════════════════════════════════════════════════

import { create } from "zustand";

const useUIStore = create((set, get) => ({
  view:         "dashboard",
  sidebar:      true,
  showNotifs:   false,
  showUserPanel: false,
  showNewWs:    false,
  showCmdPalette: false,
  showSearch:   false,
  editMode:     false,       // Dashboard drag/drop edit mode

  setView:      (view)  => set({ view }),
  setSidebar:   (v)     => set({ sidebar: v }),
  toggleSidebar:()      => set(s => ({ sidebar: !s.sidebar })),
  setNotifs:    (v)     => set({ showNotifs: v }),
  setUserPanel: (v)     => set({ showUserPanel: v }),
  setNewWs:     (v)     => set({ showNewWs: v }),
  setCmdPalette:(v)     => set({ showCmdPalette: v }),
  setSearch:    (v)     => set({ showSearch: v }),
  toggleEditMode: ()    => set(s => ({ editMode: !s.editMode })),
  setEditMode:  (v)     => set({ editMode: v }),
}));

export default useUIStore;
