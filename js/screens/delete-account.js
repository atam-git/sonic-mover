import { h, html, button, toast, pageHeader, field } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call } from "../api.js";
import { naira } from "../format.js";

export default function () {
  const s = store.get();
  const blocked = !!s.orders.active;
  const conf = field({ label: 'Type DELETE to confirm', name: "del", placeholder: "DELETE" });
  const btn = button("Delete my account", { kind: "btn-danger", disabled: true, onClick: async () => {
    await call(() => {}, { ms: 900 });
    store.reset(); toast("Account deleted"); go("/welcome", { replace: true });
  } });
  conf.input.addEventListener("input", () => (btn.disabled = conf.value !== "DELETE" || blocked));
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Delete account" }),
    h("div.content.stack.gap-4", {}, h("div.banner.banner-danger", {}, html(icon("alert", "ico-sm")), h("div", {}, h("span.banner-title", { text: "This cannot be undone" }), "Your profile, trips and verification are removed.")),
      s.wallet.balance > 0 ? h("div.banner.banner-warning", {}, html(icon("wallet", "ico-sm")), `You still have ${naira(s.wallet.balance)} in your wallet. You cannot withdraw it after the account is deleted. Withdraw it first.`) : null,
      blocked ? h("div.banner.banner-warning", {}, html(icon("nav", "ico-sm")), "Finish or cancel your active delivery first.") : null,
      conf.el), h("div.footer-bar", {}, btn));
}
