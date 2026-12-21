import { h, html, emptyState } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { tabScreen } from "../tab-screen.js";
import { naira, dayLabel, timeShort, km } from "../format.js";
import { freshOrders } from "../mock-data.js";

export default function () {
  const s = store.get();
  const hist = s.orders.history.length ? s.orders.history : freshOrders().history;
  let filter = "all";
  const holder = h("div.stack.gap-3");
  const paint = () => {
    const rows = hist.filter((o) => filter === "all" || (filter === "done" ? o.status === "DELIVERED" : o.status === "CANCELLED"));
    holder.replaceChildren();
    if (!rows.length) return holder.append(emptyState({ ic: "box", title: "No trips yet", text: "Go online and your trips will show up here." }));
    const groups = {};
    rows.forEach((o) => (groups[dayLabel(o.at)] ||= []).push(o));
    Object.entries(groups).forEach(([day, items]) => holder.append(h("div.section-title", { style: { margin: "8px 0 0" }, text: day }), h("div.list", {}, ...items.map((o) => h("button.list-row", { onclick: () => go("/activity/" + o.id) },
      h("div.lead.tint-" + (o.status === "DELIVERED" ? "success" : "danger"), { html: icon(o.type === "VENDOR" ? "store" : "box") }),
      h("div.grow", {}, h("div.title", { text: o.title }), h("div.sub", { text: `${o.pickup} to ${o.dropoff}` }), h("div.tiny.muted", { text: timeShort(o.at) })),
      h("div", { style: { textAlign: "right" } }, h("b", { style: { color: "var(--ink)" }, text: o.status === "DELIVERED" ? naira(o.fee) : "Cancelled" }), o.status === "DELIVERED" ? h("div.tiny.muted", { text: km(o.distance_km) }) : null))))));
  };
  const total = hist.filter((o) => o.status === "DELIVERED").length;
  const chips = h("div.filter-chips", {}, ...[["all", "All"], ["done", "Delivered"], ["cancelled", "Cancelled"]].map(([k, l]) => h("button", { "aria-pressed": String(k === filter), text: l, onclick: (e) => { filter = k; chips.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); paint(); } })));
  paint();
  const a = s.orders.active;
  const STAGE = { to_pickup: "Head to pickup", at_pickup: "At pickup", in_transit: "On the way to drop-off", at_dropoff: "Hand over the package" };
  const activeCard = a ? h("div.stack.gap-2", {}, h("div.section-title", { style: { margin: 0 }, text: "In progress" }), h("button.card.row.gap-3", { style: { textAlign: "left", width: "100%", border: "2px solid var(--red)" }, onclick: () => go("/trip/" + a.id) },
    h("span.dot-live.on"), h("div.grow", {}, h("b", { text: a.title }), h("div.small.muted", { text: `${STAGE[a.stage] || "Active"} · ${a.pickup?.label || ""} to ${a.dropoff?.label || ""}` })), h("b", { style: { color: "var(--ink)" }, text: naira(a.fee) }), html(icon("chevron", "ico-sm")))) : null;
  return tabScreen({ mood: "deep", kick: a ? "1 in progress" : `${total} delivered`, small: "all your", big: "trips", body: h("div.stack.gap-4", {}, activeCard, chips, holder) });
}
