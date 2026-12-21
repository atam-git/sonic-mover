import { h, html, button, toast, sheet, gateButton } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { heroScreen } from "../hero.js";
import { naira, maskAccount } from "../format.js";
import { call, ApiError, friendly } from "../api.js";

// POST /driver/wallet/withdraw { amount, account_number?, bank_code?, narration? }. Defaults to the verified bank account.
// Pending withdrawals are held against the available balance (wallet.controller.ts). No fee or minimum is shown: the backend defines none.
export default function () {
  const s = store.get();
  const bank = s.bank;
  const avail = Math.max(0, s.wallet.balance - (s.wallet.pending_withdrawal || 0));
  let amount = Math.min(avail, 10000);
  const input = h("input", { inputmode: "numeric", value: amount, "aria-label": "Amount in naira", style: { border: 0, outline: 0, background: "transparent", fontFamily: "var(--font-display)", fontStyle: "italic", fontWeight: 900, fontSize: "2.6rem", textAlign: "center", width: "100%", color: "var(--ink)" } });
  const err = h("div.center", { role: "alert", style: { color: "var(--red)", fontWeight: 600, minHeight: "20px", fontSize: "13px" } });
  const check = () => {
    amount = +input.value.replace(/\D/g, "") || 0;
    input.value = amount ? amount.toLocaleString("en-NG") : "";
    err.textContent = !amount ? "Enter an amount" : amount > avail ? `You can withdraw up to ${naira(avail)}` : "";
    btn.disabled = !!err.textContent;
  };
  input.addEventListener("input", check);
  const quick = h("div.row.gap-2", { style: { justifyContent: "center" } }, ...[5000, 10000, avail].filter((v, i, a) => v > 0 && a.indexOf(v) === i).map((v) => h("button.chip", { style: { minHeight: "40px", padding: "0 16px", background: "var(--field)", color: "var(--ink)" }, onclick: () => { input.value = v; check(); }, text: v === avail ? "All" : naira(v) })));
  const btn = button("Continue", { onClick: confirm });
  gateButton(btn, () => { const n = +String(input.value).replace(/\D/g, "") || 0; return n > 0 && n <= avail; });
  async function confirm() {
    const ok = await sheet({ title: "Confirm withdrawal", build: ({ body, setFoot, close }) => {
      body.append(h("div.stack.gap-2", { style: { alignItems: "center", padding: "6px 0 14px" } }, h("div.big-amount", { text: naira(amount) }), h("p.muted.center", { text: `to ${bank.account_name}` }), h("p.muted.center", { text: `${bank.bank_name} ${maskAccount(bank.account_number)}` })), h("div.banner.banner-info", {}, html(icon("clock", "ico-sm")), "Transfers usually arrive within a few minutes. The money stays in your balance until the transfer completes."));
      setFoot(button("Withdraw " + naira(amount), { onClick: async () => {
        try { await call(() => { if (amount === 13) throw new ApiError("INSUFFICIENT", "Insufficient wallet balance"); }, { ms: 900 }); close(true); }
        catch (e) { toast(friendly(e), { type: "error", title: "Withdrawal failed" }); close(false); }
      } }), button("Cancel", { kind: "btn-ghost", onClick: () => close(false) }));
    } });
    if (!ok) return;
    store.set((st) => ({ ...st, wallet: { ...st.wallet, pending_withdrawal: (st.wallet.pending_withdrawal || 0) + amount }, transactions: [{ id: "t" + Date.now(), kind: "withdrawal", label: `Withdrawal to ${bank.bank_name} ${maskAccount(bank.account_number)}`, amount: -amount, at: new Date().toISOString(), status: "pending" }, ...st.transactions], notifications: [{ id: "n" + Date.now(), kind: "money", title: "Withdrawal started", body: `${naira(amount)} is on its way to your ${bank.bank_name} account.`, at: new Date().toISOString(), read: false }, ...st.notifications] }));
    toast(`${naira(amount)} is on its way to your ${bank.bank_name} account.`, { type: "success", title: "Withdrawal started" });
    go("/money", { replace: true });
  }
  const body = h("div.stack.gap-4", {},
    h("div.card.row.gap-3", { style: { background: "var(--field)", boxShadow: "none" } }, h("div", { html: icon("bank"), style: { width: "44px", height: "44px", borderRadius: "14px", background: "#fff", display: "grid", placeItems: "center" } }), h("div.grow", {}, h("div.bold", { style: { color: "var(--ink)" }, text: bank.bank_name || "Bank" }), h("div.small.muted", { text: `${bank.account_name} · ${maskAccount(bank.account_number)}` })), h("span.chip.chip-success", { text: "Verified" })),
    h("div.stack.gap-2", { style: { alignItems: "center", padding: "12px 0" } }, h("span.small.muted", { text: "Amount" }), h("div.row", { style: { width: "100%", justifyContent: "center" } }, h("span", { style: { fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "2.6rem", color: "var(--muted)" }, text: "₦" }), input), err),
    quick, h("p.tiny.muted.center", { text: `Available ${naira(avail)}` }));
  setTimeout(check, 0);
  return heroScreen({ mood: "deep", kick: "Withdraw", small: "send it to", big: "my bank", back: true, body, footer: btn });
}
