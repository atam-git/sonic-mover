// Light, dark or follow the device. Saved on its own key so switching demo scenarios does not reset it.
const KEY = "sonic-mover-redesign/theme";
const mq = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();

export const getPreference = () => localStorage.getItem(KEY) || "system";
export const resolved = () => (getPreference() === "system" ? (mq.matches ? "dark" : "light") : getPreference());

export function apply() {
  const t = resolved();
  document.documentElement.dataset.theme = t;
  const color = t === "dark" ? "#130c0d" : "#F5F6FA";
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = color; m.removeAttribute("media"); });
  document.dispatchEvent(new Event("themechange"));
  listeners.forEach((fn) => fn(getPreference()));
}

export function setPreference(p) {
  if (p === "system") localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, p);
  apply();
}

export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
mq.addEventListener("change", () => getPreference() === "system" && apply());
apply();
