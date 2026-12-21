import { h, html, pageHeader } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";

const REVIEWS = [["Amaka E.", 5, "Fast and careful with my documents. Thank you!", "2 days ago"], ["Tunde B.", 5, "Arrived before the time. Polite.", "4 days ago"], ["Ngozi O.", 4, "Good, but called a few times to find the gate.", "1 week ago"], ["Seyi A.", 5, "Perfect.", "2 weeks ago"]];
export default function () {
  const d = store.get().driver;
  const dist = [[5, 0.82], [4, 0.13], [3, 0.03], [2, 0.01], [1, 0.01]];
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Ratings" }),
    h("div.content.stack.gap-4", {}, h("div.card.row.gap-4", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("div", { style: { textAlign: "center" } }, h("div.big-amount", { style: { fontSize: "3rem" }, text: String(d.rating) }), h("div.tiny.muted", { text: `${d.rating_count} reviews` })), h("div.grow.stack.gap-2", {}, ...dist.map(([n, p]) => h("div.row.gap-2", {}, h("span.tiny.muted", { style: { width: "10px" }, text: String(n) }), h("div.bar", { style: { flex: 1 } }, h("span", { style: { width: p * 100 + "%" } })))))),
      h("h3", { text: "Recent reviews" }), ...REVIEWS.map(([n, r, t, w]) => h("div.card.stack.gap-2", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("div.row.between", {}, h("b", { style: { color: "var(--ink)" }, text: n }), h("span", { style: { color: "var(--org)", letterSpacing: "2px" }, text: "★".repeat(r) + "☆".repeat(5 - r) })), h("p.small", { text: t }), h("div.tiny.muted", { text: w })))));
}
