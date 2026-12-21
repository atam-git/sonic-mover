import { h, html, field, selectField, button, toast, gateButton, pokeGates } from "../ui.js";
import { icon } from "../icons.js";
import { stepLayout } from "./_step.js";
import * as store from "../store.js";
import { call, rules, resolveAccount, friendly, BANK_ERRORS } from "../api.js";
import { go } from "../router.js";
import { pushBankChanged, afterAutoVerify } from "../push.js";
import { BANKS } from "../mock-data.js";

export default function () {
  const b = store.get().bank;
  let resolved = b.account_name || "", seq = 0;
  const nameBox = h("div.hidden", { role: "status", "aria-live": "polite" });
  let softFail = false, nameState = null;
  const paintName = (state, text, code) => {
    nameState = state; pokeGates();
    if (!state) { nameBox.className = "hidden"; nameBox.replaceChildren(); return; }
    const tone = state === "ok" ? "success" : state === "loading" ? "info" : state === "soft" ? "warning" : "danger";
    nameBox.className = "banner banner-" + tone;
    const title = state === "ok" ? "Account found" : state === "loading" ? "Checking your account…" : BANK_ERRORS[code]?.[0] || "We could not confirm this account";
    nameBox.replaceChildren(html(icon(state === "ok" ? "shieldcheck" : state === "loading" ? "clock" : "alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: title }),
      state === "ok" ? h("span", {}, h("b", { text }), h("br"), "Check that this is your name. If it is not, fix the account number or bank.") : text));
  };
  const bank = selectField({ label: "Bank", name: "bank", options: BANKS.map((x) => ({ value: x.code, label: x.name })), value: b.bank_code, placeholder: "Select your bank", searchable: true, onChange: () => lookup() });
  const acct = field({ label: "Account number", name: "acct", value: b.account_number, inputmode: "numeric", maxlength: 10, placeholder: "10 digits", validate: rules.account, tick: false, onInput: (v, el) => { el.value = v.replace(/\D/g, ""); resolved = ""; softFail = false; paintName(null); if (el.value.length === 10) lookup(); } });
  const lookup = async () => {
    if (!bank.value || acct.value.length !== 10) return;
    const mine = ++seq;
    paintName("loading", "Checking account…");
    try { const r = await resolveAccount(bank.value, acct.value); if (mine !== seq) return; resolved = r.account_name; paintName("ok", resolved); }
    catch (e) { if (mine !== seq) return; resolved = ""; softFail = e.code === "BANK_LOOKUP_UNAVAILABLE" || e.code === "NETWORK"; paintName(softFail ? "soft" : "err", e.message, e.code); }
  };
  if (resolved) paintName("ok", resolved);
  const submit = button("Save bank account", { disabled: false, onClick: async () => {
    bank.setError(bank.value ? "" : "Choose your bank");
    const e = rules.account(acct.value); acct.setError(e);
    if (!bank.value || e) return;
    if (!resolved && !softFail) { toast("Check the account number and the bank.", { type: "warning", title: "We could not confirm this account" }); return lookup(); }
    await call(() => {}, { ms: 700 });
    const bk = BANKS.find((x) => x.code === bank.value);
    const before = store.get(), wasActive = before.account.standing === "active";
    const changed = before.bank.account_number !== acct.value || before.bank.bank_code !== bk.code;
    store.set((st) => ({ ...st, bank: { bank_code: bk.code, bank_name: bk.name, account_number: acct.value, account_name: resolved || "" } }));
    // Backend: a saved account that passed the lookup is verified at once (is_verified true), no admin review. The holder name is the one the lookup returned.
    store.setSection("bank_account", "verified");
    toast(resolved ? `${resolved} · ${bk.name}` : bk.name, { type: "success", title: "Bank account verified" });
    if (wasActive && changed) setTimeout(pushBankChanged, 1200); // backend sends a push and an email for every change
    if (!afterAutoVerify()) go("/verify", { replace: true });
  } });
  // Enable Save only when a bank is chosen, the number is 10 digits, the lookup is done, and it passed (or was only unavailable).
  gateButton(submit, () => bank.valid && acct.value.length === 10 && nameState !== "loading" && (!!resolved || softFail));
  return stepLayout("bank", {
    dirty: () => !!acct.value && !resolved,
    body: h("div.stack.gap-4", {}, bank.el, acct.el, nameBox, h("div.banner.banner-info", {}, html(icon("info", "ico-sm")), "Withdrawals go to this account. We confirm the account name with your bank, and tell you by email and in the app whenever it changes.")),
    footer: submit,
  });
}
