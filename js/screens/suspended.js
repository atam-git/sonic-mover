import { h, html, button } from "../ui.js";
import * as store from "../store.js";
import { SUPPORT } from "../mock-data.js";
import { go } from "../router.js";
import { heroScreen } from "../hero.js";
import { sealWarn } from "../shapes.js";
import { dateShort } from "../format.js";

export default function () {
  const n = store.get().account.notice, sp = store.get().account.suspension;
  return heroScreen({ collapse: false, mood: "ink", back: false, kick: "Account suspended", small: "you cannot ride", big: "right now", sub: "This is not permanent. Contact support to sort it out.",
    body: h("div.stack.gap-4", {}, h("div.fin", { html: sealWarn() }), h("div.banner.banner-danger", {}, h("div", {}, h("span.banner-title", { text: sp?.suspended_at ? `Suspended on ${dateShort(sp.suspended_at)}` : "Reason" }), sp?.reason || n?.message || "Your account is suspended.")),
      h("div.card.stack.gap-2", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("b", { style: { color: "var(--ink)" }, text: "Contact support" }), h("div.small", { text: SUPPORT.email }), h("div.small", { text: SUPPORT.phone }))),
    footer: [h("a.btn.btn-primary", { href: "tel:" + SUPPORT.phone.replace(/\s/g, ""), style: { color: "#fff" }, text: "Call support" }), h("button.btn.btn-ghost", { onclick: () => { store.update("session.loggedIn", false); go("/login", { replace: true }); }, text: "Log out" })] });
}
