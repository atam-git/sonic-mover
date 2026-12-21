import { h, html, pageHeader, pickerSheet, toast, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { getPreference, setPreference, onChange } from "../theme.js";

export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  function installRow() {
    if (standalone()) return h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: "Installed" }), h("div.sub", { text: "You are using Sonic Mover as an app." })), html(icon("shieldcheck", "ico-sm")));
    const can = !!window.__installPrompt;
    return h("button.list-row.no-lead", { onclick: async () => {
      const ev = window.__installPrompt;
      if (!ev) return toast("In your browser menu choose Add to Home screen (Install app).", { type: "info", title: "Install Sonic Mover", ms: 5000 });
      ev.prompt(); await ev.userChoice; window.__installPrompt = null; paint();
    } }, h("div.grow", {}, h("div.title", { text: "Install Sonic Mover" }), h("div.sub", { text: can ? "Add it to your home screen. Opens full screen, works offline." : "Use your browser menu: Add to Home screen." })), html(icon("download", "ico-sm")));
  }
  async function clearAll() {
    const ok = await confirmDialog({ title: "Clear all saved data?", message: "Your account, vehicle, bank, trips and progress in this prototype are erased. You start again from the first launch. Your theme choice is kept.", confirmLabel: "Clear and restart", cancelLabel: "Keep my data", icon: "refresh", danger: true });
    if (!ok) return;
    Object.keys(localStorage).filter((k) => k.startsWith("sonic-mover-redesign/") && !k.endsWith("/theme")).forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
    location.hash = "/splash";
    location.reload();
  }
  const paint = () => {
    const s = store.get().settings, perms = store.get().permissions;
    const sw = (key, title, sub) => h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: title }), h("div.sub", { text: sub })), h("button.switch", { role: "switch", "aria-checked": String(s[key]), "aria-label": title, onclick: () => store.update("settings." + key, !s[key]) }));
    const permRow = (k, title) => h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: title })), h("span.chip." + (perms[k] === "granted" ? "chip-success" : ""), { text: perms[k] === "granted" ? "Allowed" : "Not allowed" }), perms[k] !== "granted" ? h("button.btn.btn-sm.btn-secondary", { text: "Allow", onclick: () => store.update("permissions." + k, "granted") }) : null);
    const apps = [{ value: "maps", label: "Google Maps" }, { value: "waze", label: "Waze" }];
    root.replaceChildren(pageHeader({ title: "Settings" }), h("div.content.stack.gap-4", {},
      h("div.section-title", { style: { margin: 0 }, text: "Appearance" }), h("div.list", {}, h("div.list-row.no-lead", { style: { flexDirection: "column", alignItems: "stretch", gap: "10px" } }, h("div.grow", {}, h("div.title", { text: "Theme" }), h("div.sub", { text: "System follows your phone setting." })),
        h("div.segmented", { role: "tablist", "aria-label": "Theme" }, ...[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, l]) => h("button", { role: "tab", "aria-selected": String(getPreference() === v), onclick: () => { setPreference(v); toast(v === "system" ? "Following your phone" : v === "dark" ? "Dark mode on" : "Light mode on", { type: "success", ms: 1500 }); } }, l))))),
      h("div.section-title", { style: { margin: 0 }, text: "Alerts" }), h("div.list", {}, sw("sound", "Request sound", "Play a sound for new requests"), sw("push", "Push notifications", "Trips, money and account updates")),
      h("div.section-title", { style: { margin: 0 }, text: "Navigation" }), h("div.list", {}, h("button.list-row.no-lead", { onclick: async () => { const v = await pickerSheet({ title: "Open directions in", options: apps, value: s.navApp }); if (v) store.update("settings.navApp", v); } }, h("div.grow", {}, h("div.title", { text: "Maps app" }), h("div.sub", { text: apps.find((a) => a.value === s.navApp).label })), html(icon("chevron", "ico-sm")))),
      h("div.section-title", { style: { margin: 0 }, text: "Permissions" }), h("div.list", {}, permRow("location", "Location"), permRow("notifications", "Notifications")),
      h("div.section-title", { style: { margin: 0 }, text: "App" }), h("div.list", {}, installRow()),
      h("div.section-title", { style: { margin: 0 }, text: "Prototype data" }), h("div.list", {}, h("button.list-row.no-lead", { onclick: clearAll }, h("div.grow", {}, h("div.title", { text: "Clear saved data and restart" }), h("div.sub", { text: "Everything you set up is saved in this browser. This erases it and starts again from the first launch." })), html(icon("refresh", "ico-sm")))),
      h("p.tiny.muted.center", { text: "Language: English" })));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  ctx.onCleanup(onChange(paint));
  document.addEventListener("installable", paint);
  ctx.onCleanup(() => document.removeEventListener("installable", paint));
  return root;
}
