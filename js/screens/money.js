import { h, html, button, skeletonRows } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { tabScreen } from "../tab-screen.js";
import { naira, nairaShort, dayLabel, timeShort } from "../format.js";

export default function (ctx) {
  const s = store.get();
  const w = s.wallet;
  const available = Math.max(0, w.balance - (w.pending_withdrawal || 0));
  const days = ["M", "T", "W", "T", "F", "S", "S"], vals = [8200, 12400, 6100, 15800, 9400, 21000, 0];
  const max = Math.max(...vals);
  const today = (new Date().getDay() + 6) % 7;
  const bars = h("div.bars", {}, ...days.map((d, i) => h("div" + (i === today ? ".today" : ""), {}, h("i", { style: { height: Math.max(4, (vals[i] / max) * 70) + "px" } }), d)));
  let filter = "all";
  const list = h("div.list");
  const paint = () => {
    const rows = store.get().transactions.filter((t) => filter === "all" || t.kind === filter);
    list.replaceChildren(...rows.map((t) => h("button.list-row", { onclick: () => go("/money/transaction/" + t.id) },
      h("div.lead.tint-" + (t.kind === "earning" ? "success" : "info"), { html: icon(t.kind === "earning" ? "arrowdown" : "arrowup") }),
      h("div.grow", {}, h("div.title", { text: t.label }), h("div.sub", { text: `${dayLabel(t.at)}, ${timeShort(t.at)}${t.status === "failed" ? " · Failed" : t.status === "pending" ? " · Processing" : ""}` })),
      h("b", { style: { color: t.status === "failed" ? "var(--muted)" : t.amount > 0 ? "var(--ok-press)" : "var(--ink)" }, text: (t.amount > 0 ? "+" : "") + naira(t.amount) }))));
  };
  const chips = h("div.filter-chips", {}, ...[["all", "All"], ["earning", "Earnings"], ["withdrawal", "Withdrawals"]].map(([k, l]) => h("button", { "aria-pressed": String(k === filter), text: l, onclick: (e) => { filter = k; chips.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); paint(); } })));
  paint();
  const bankOk = s.account.sections.bank_account.status === "verified";
  return tabScreen({
    kick: "Available to withdraw", small: "your money,", big: naira(available),
    body: h("div.stack.gap-4", {},
      button("Withdraw", { icon: "arrowup", disabled: !bankOk || available <= 0, onClick: () => go("/money/withdraw") }),
      !bankOk ? h("div.banner.banner-warning", {}, html(icon("info", "ico-sm")), h("div", {}, h("span.banner-title", { text: "Bank account not verified" }), "Finish verification to withdraw.", " ", h("a", { href: "#/verify/bank", text: "Add bank" }))) : w.pending_withdrawal ? h("div.banner.banner-info", {}, html(icon("clock", "ico-sm")), `${naira(w.pending_withdrawal)} is on its way to your bank. It leaves your balance when the transfer completes.`) : null,
      h("div.stat-grid", {}, ...[["Balance", nairaShort(w.balance)], ["Total earned", nairaShort(w.total_credit)], ["Withdrawn", nairaShort(w.total_debit)]].map(([l, v]) => h("div.stat", {}, h("b", { text: v }), h("span", { text: l })))),
      h("div.card.stack.gap-3", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("div.row.between", {}, h("h4", { text: "This week" }), h("b", { text: naira(vals.reduce((a, b) => a + b, 0)) })), bars),
      h("h3", { text: "History" }), chips, list),
  });
}
