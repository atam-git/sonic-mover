import { h, html, pageHeader, pickerSheet, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";

export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const paint = () => {
    const s = store.get().settings, perms = store.get().permissions;
    const sw = (key, title, sub) => h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: title }), h("div.sub", { text: sub })), h("button.switch", { role: "switch", "aria-checked": String(s[key]), "aria-label": title, onclick: () => store.update("settings." + key, !s[key]) }));
    const permRow = (k, title) => h("div.list-row.no-lead", {}, h("div.grow", {}, h("div.title", { text: title })), h("span.chip." + (perms[k] === "granted" ? "chip-success" : ""), { text: perms[k] === "granted" ? "Allowed" : "Not allowed" }), perms[k] !== "granted" ? h("button.btn.btn-sm.btn-secondary", { text: "Allow", onclick: () => store.update("permissions." + k, "granted") }) : null);
    const apps = [{ value: "maps", label: "Google Maps" }, { value: "waze", label: "Waze" }];
    root.replaceChildren(pageHeader({ title: "Settings" }), h("div.content.stack.gap-4", {},
      h("div.section-title", { style: { margin: 0 }, text: "Alerts" }), h("div.list", {}, sw("sound", "Request sound", "Play a sound for new requests"), sw("push", "Push notifications", "Trips, money and account updates")),
      h("div.section-title", { style: { margin: 0 }, text: "Navigation" }), h("div.list", {}, h("button.list-row.no-lead", { onclick: async () => { const v = await pickerSheet({ title: "Open directions in", options: apps, value: s.navApp }); if (v) store.update("settings.navApp", v); } }, h("div.grow", {}, h("div.title", { text: "Maps app" }), h("div.sub", { text: apps.find((a) => a.value === s.navApp).label })), html(icon("chevron", "ico-sm")))),
      h("div.section-title", { style: { margin: 0 }, text: "Permissions" }), h("div.list", {}, permRow("location", "Location"), permRow("notifications", "Notifications")),
      h("p.tiny.muted.center", { text: "Language: English" })));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  return root;
}
