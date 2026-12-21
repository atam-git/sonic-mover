import { h, html, pageHeader } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { freshOrders } from "../mock-data.js";
import { naira, dateShort, timeShort, km } from "../format.js";
import { statusChip } from "../ui.js";

export default function (ctx) {
  const s = store.get();
  const hist = s.orders.history.length ? s.orders.history : freshOrders().history;
  const o = hist.find((x) => x.id === ctx.params.id) || hist[0];
  const row = (k, v) => h("div.row.between", { style: { padding: "12px 0", borderBottom: "1px solid var(--line)" } }, h("span.muted", { text: k }), h("b", { style: { color: "var(--ink)" }, text: v }));
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: o.title, subtitle: o.id.toUpperCase() }),
    h("div.content.stack.gap-4", {},
      h("div.row.between", {}, statusChip(o.status === "DELIVERED" ? "success" : "danger", o.status === "DELIVERED" ? "Delivered" : "Cancelled", o.status === "DELIVERED" ? "check" : "close"), h("span.small.muted", { text: dateShort(o.at) + ", " + timeShort(o.at) })),
      h("div.card", {}, h("div.route", {}, h("div.stop", {}, h("div.dot.pick", { html: icon("dot") }), h("div", {}, h("div.lbl", { text: "Pickup" }), h("div.addr", { text: o.pickup }))), h("div.stop", {}, h("div.dot.drop", { html: icon("pin") }), h("div", {}, h("div.lbl", { text: "Drop-off" }), h("div.addr", { text: o.dropoff }))))),
      h("div.card", {}, row("Type", o.type === "VENDOR" ? "Vendor order" : "Package"), row("Distance", km(o.distance_km)), row("Your earning", o.status === "DELIVERED" ? naira(o.fee) : "₦0"), o.rating ? row("Customer rating", "★ " + o.rating) : null),
      h("a", { href: "#/help", text: "Report a problem with this trip" })));
}
