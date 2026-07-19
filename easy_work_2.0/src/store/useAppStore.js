// ══════════════════════════════════════════════════════════════════
// APP STORE — Zustand store for workspace data state
// ══════════════════════════════════════════════════════════════════

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { SEED, USERS_SEED, WS_SEED, ME } from "../utils/seedData.js";
import { LS_SESSION, LS_META, LS_USERS, wsDataKey } from "../utils/constants.js";
import { storage } from "../services/storage.js";

const useAppStore = create(
  subscribeWithSelector((set, get) => ({
    // ── Auth ──────────────────────────────────────────────────────
    currentUser:  null,
    allUsers:     USERS_SEED,
    wsRegistry:   WS_SEED,
    currentWsId:  "ws_001",

    // ── Workspace Data ────────────────────────────────────────────
    state: SEED,

    // ── Computed ──────────────────────────────────────────────────
    getCurrentWs() {
      const { wsRegistry, currentWsId } = get();
      return wsRegistry.find(w => w.id === currentWsId) || wsRegistry[0];
    },

    // ── Init from localStorage ────────────────────────────────────
    hydrate() {
      const wsReg  = storage.get(LS_META,  WS_SEED);
      const users  = storage.get(LS_USERS, USERS_SEED);
      const session = storage.get(LS_SESSION, null);
      set({ wsRegistry: wsReg, allUsers: users });

      if (session) {
        const { userId, workspaceId } = session;
        const user = users.find(u => u.id === userId);
        const ws   = wsReg.find(w => w.id === workspaceId);
        if (user && ws) get().loginUser(user, workspaceId, wsReg, users);
      }
    },

    // ── Login / Logout ────────────────────────────────────────────
    loginUser(user, wsId, reg, users) {
      const wsr = reg || get().wsRegistry;
      const ws  = wsr.find(w => w.id === wsId) || wsr[0];
      Object.assign(ME, {
        id: user.id, name: user.name, email: user.email,
        avatar: user.avatar, role: user.title,
        workspace: ws?.name || "", workspaces: wsr.map(w => w.name),
      });
      set({ currentUser: user, currentWsId: ws?.id || wsId });

      // Load workspace data
      const raw = storage.get(wsDataKey(ws?.id || wsId), null);
      if (raw?.tasks && raw?.todos && raw?.taskHistory) {
        set({ state: raw });
      } else {
        set({ state: SEED });
      }

      storage.set(LS_SESSION, { userId: user.id, workspaceId: ws?.id || wsId });
    },

    handleLogin(user) {
      const { wsRegistry } = get();
      const wsId = wsRegistry.find(w => w.members.includes(user.id))?.id || wsRegistry[0].id;
      get().loginUser(user, wsId);
    },

    handleSignOut() {
      storage.remove(LS_SESSION);
      set({ currentUser: null });
    },

    // ── Workspace CRUD ────────────────────────────────────────────
    handleSwitchWs(wsId) {
      const { currentUser, currentWsId, state } = get();
      if (!currentUser) return;
      storage.set(wsDataKey(currentWsId), state);
      get().loginUser(currentUser, wsId);
    },

    handleCreateWs({ name, desc, color }) {
      const { currentUser, wsRegistry } = get();
      const id = `ws_${Date.now()}`;
      const newWs = { id, name, color, description: desc, ownerId: currentUser.id, members: [currentUser.id], createdAt: new Date().toISOString() };
      const updated = [...wsRegistry, newWs];
      set({ wsRegistry: updated });
      storage.set(LS_META, updated);
      storage.set(wsDataKey(id), SEED);
      get().loginUser(currentUser, id, updated);
      return newWs;
    },

    handleRenameWs(wsId, name) {
      const updated = get().wsRegistry.map(w => w.id === wsId ? { ...w, name } : w);
      set({ wsRegistry: updated });
      storage.set(LS_META, updated);
      if (wsId === get().currentWsId) Object.assign(ME, { workspace: name });
    },

    handleDeleteWs(wsId) {
      const updated = get().wsRegistry.filter(w => w.id !== wsId);
      set({ wsRegistry: updated });
      storage.set(LS_META, updated);
      storage.remove(wsDataKey(wsId));
    },

    handleResetWs() {
      set({ state: SEED });
      storage.set(wsDataKey(get().currentWsId), SEED);
    },

    // ── User CRUD ─────────────────────────────────────────────────
    handleUpdateUser(updated) {
      const newUsers = get().allUsers.map(u => u.id === updated.id ? updated : u);
      set({ allUsers: newUsers, currentUser: updated });
      Object.assign(ME, { name: updated.name, avatar: updated.avatar });
      storage.set(LS_USERS, newUsers);
    },

    handleToggleRole(userId) {
      const newUsers = get().allUsers.map(u =>
        u.id === userId ? { ...u, role: u.role === "admin" ? "member" : "admin" } : u
      );
      set({ allUsers: newUsers });
      storage.set(LS_USERS, newUsers);
    },

    handleRemoveMember(userId) {
      const { wsRegistry, currentWsId } = get();
      const updated = wsRegistry.map(w =>
        w.id === currentWsId ? { ...w, members: w.members.filter(id => id !== userId) } : w
      );
      set({ wsRegistry: updated });
      storage.set(LS_META, updated);
    },

    // ── App State (workspace data) ────────────────────────────────
    setState(updater) {
      const newState = typeof updater === "function" ? updater(get().state) : updater;
      set({ state: newState });
      const { currentUser, currentWsId } = get();
      if (currentUser && currentWsId) storage.set(wsDataKey(currentWsId), newState);
    },
  }))
);

export default useAppStore;
