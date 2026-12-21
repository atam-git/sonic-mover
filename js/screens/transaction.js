import { h, html, pageHeader } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { naira, dateShort, timeShort } from "../format.js";
import { sealOk, sealWarn } from "../shapes.js";

export default function (ctx) {
  const list = store.get().transactions;
  const t = list.find((x) => x.id === ctx.params.id) || list[0];
  const failed = t.status === "failed";
  const row = (k, v) => h("div.row.between", { style: { padding: "12px 0", borderBottom: "1px solid var(--line)" } }, h("span.muted", { text: k }), h("b", { style: { color: "var(--ink)" }, text: v }));
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Transaction" }),
    h("div.content.stack.gap-4", {}, h("div.center", {}, h("div.fin", { html: failed ? sealWarn() : sealOk() }), h("div.big-amount", { text: (t.amount > 0 ? "+" : "") + naira(t.amount) }), h("p.muted", { text: failed ? "Failed. Your money is still in your balance." : t.status === "pending" ? "Transfer in progress. Usually a few minutes." : t.kind === "earning" ? "Delivery earning" : "Withdrawal completed" })),
      h("div.card", {}, row("Details", t.label), row("Date", dateShort(t.at) + ", " + timeShort(t.at)), row("Status", failed ? "Failed" : t.status === "pending" ? "Processing" : "Completed"), row("Reference", "SNC-" + t.id.toUpperCase() + "-" + Math.abs(t.amount)))));
}
