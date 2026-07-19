// ══════════════════════════════════════════════════════════════════
// FORMATTERS — Date/time helpers, uid generator
// ══════════════════════════════════════════════════════════════════

export const now      = () => new Date().toISOString();
export const daysAgo  = (n) => new Date(Date.now() - n * 86400000).toISOString();
export const daysFrom = (n) => new Date(Date.now() + n * 86400000).toISOString();

export const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso), n = new Date(), diff = d - n, abs = Math.abs(diff);
  if (abs < 3600000)  return diff > 0 ? `in ${Math.round(diff/60000)}m`   : `${Math.round(abs/60000)}m ago`;
  if (abs < 86400000) return diff > 0 ? `in ${Math.round(diff/3600000)}h` : `${Math.round(abs/3600000)}h ago`;
  return d.toLocaleDateString("en-US", { month:"short", day:"numeric" });
};

export const fmtTime  = (iso) => iso ? new Date(iso).toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"}) : "";
export const fmtShort = (iso) => { if(!iso)return""; return new Date(iso).toLocaleDateString("en-US",{month:"short",day:"numeric"}); };
export const fmtFull  = (iso) => iso ? new Date(iso).toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"}) : "";

export const bucket = (iso) => {
  if (!iso) return "Older";
  const days = Math.floor((Date.now() - new Date(iso)) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days <= 7)  return "This Week";
  if (days <= 30) return "This Month";
  return "Older";
};

export const uid = () => `id_${Date.now()}_${Math.random().toString(36).slice(2,6)}`;
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
