import { h, html, pageHeader, emptyState } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { ago } from "../format.js";
import { go } from "../router.js";

const IC = { order: "box", money: "wallet", account: "shield" };
const TO = { order: "/home", money: "/money", account: "/verify" };
export default function (ctx) {
  const root = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const paint = () => {
    const list = store.get().notifications;
    root.replaceChildren(pageHeader({ title: "Notifications", right: list.some((n) => !n.read) ? h("button.btn.btn-ghost.btn-sm", { text: "Mark all read", onclick: () => store.update("notifications", (l) => l.map((n) => ({ ...n, read: true }))) }) : null }),
      list.length ? h("div.content", {}, h("div.list", {}, ...list.map((n) => h("button.list-row", { onclick: () => { store.update("notifications", (l) => l.map((x) => (x.id === n.id ? { ...x, read: true } : x))); go(TO[n.kind]); } }, h("div.lead" + (n.read ? "" : ".tint-action"), { html: icon(IC[n.kind]) }), h("div.grow", {}, h("div.title", { text: n.title }), h("div.sub", { text: n.body }), h("div.tiny.muted", { text: ago(n.at) })), n.read ? null : h("span.badge-dot"))))) : h("div.content", {}, emptyState({ ic: "bell", title: "All caught up", text: "New requests and updates show here." })));
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  return root;
}
