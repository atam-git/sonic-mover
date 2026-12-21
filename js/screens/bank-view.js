import { h, html, button, pageHeader, statusChip, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { maskAccount } from "../format.js";

export default function () {
  const s = store.get(), b = s.bank, sec = s.account.sections.bank_account;
  if (!b.account_number) return h("div.stack", { style: { flex: 1 } }, pageHeader({ title: "Bank account" }), h("div.content", {}, h("div.empty", {}, h("div.art", { html: icon("bank", "ico-lg") }), h("h3", { text: "No bank account" }), h("p", { text: "Add one to withdraw your earnings." }), button("Add bank account", { onClick: () => go("/verify/bank") }))));
  const label = sec.status === "verified" ? ["success", "Verified"] : sec.status === "rejected" ? ["danger", "Needs fixing"] : ["warning", "In review"];
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Bank account" }),
    h("div.content.stack.gap-4", {}, h("div.poster.wait", { style: { aspectRatio: "auto", padding: "22px", textAlign: "left", background: "var(--ink-2)", animation: "none" } }, h("div.row.between", {}, h("div.small", { style: { color: "#cdbdb8" }, text: b.bank_name }), statusChip(label[0], label[1])), h("div", { style: { fontFamily: "var(--font-display)", fontStyle: "italic", fontWeight: 900, fontSize: "1.7rem", letterSpacing: ".08em", margin: "26px 0 8px", color: "#fff" }, text: maskAccount(b.account_number) }), h("div.small", { style: { color: "#fff" }, text: b.account_name })),
      sec.reason ? h("div.banner.banner-danger", {}, html(icon("alert", "ico-sm")), sec.reason) : null,
      h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), "The new account is confirmed with your bank straight away. We tell you by email and in the app whenever it changes.")),
    h("div.footer-bar", {}, button("Change bank account", { kind: "btn-secondary", onClick: async () => { const ok = await confirmDialog({ title: "Change bank account?", message: "Future withdrawals will go to the new account. We will send you a notice that it changed.", confirmLabel: "Continue" }); if (ok) go("/verify/bank"); } })));
}
