export const naira = (n, opts = {}) => {
  const v = Number(n) || 0;
  const s = Math.abs(v).toLocaleString("en-NG", { minimumFractionDigits: opts.dec ? 2 : 0, maximumFractionDigits: opts.dec ? 2 : 0 });
  return (v < 0 ? "-" : "") + "₦" + s;
};

export const km = (n) => `${Number(n).toFixed(1)} km`;
export const mins = (n) => (n >= 60 ? `${Math.floor(n / 60)} hr ${n % 60} min` : `${n} min`);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const dateShort = (d) => {
  d = new Date(d);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const timeShort = (d) => {
  d = new Date(d);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
};

export const dayLabel = (d) => {
  d = new Date(d);
  const now = new Date();
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return DAYS[d.getDay()];
  return dateShort(d);
};

export const ago = (iso) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} hr ago`;
  return dayLabel(iso);
};

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

export const maskAccount = (n = "") => (n.length > 4 ? "••••" + n.slice(-4) : n);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
export const minutesFromNow = (m) => new Date(Date.now() + m * 60000).toISOString();
export const minutesAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
export const daysAgo = (d, hour = 14) => {
  const x = new Date();
  x.setDate(x.getDate() - d);
  x.setHours(hour, 12, 0, 0);
  return x.toISOString();
};

export const nairaShort = (n) => {
  const v = Math.abs(Number(n) || 0);
  if (v >= 1e6) return "₦" + (v / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M";
  if (v >= 1e4) return "₦" + Math.round(v / 1000) + "k";
  return naira(n);
};
