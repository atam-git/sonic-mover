import { h, html, button, toast } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { heroScreen } from "../hero.js";
import { sealOk } from "../shapes.js";
import { naira, km } from "../format.js";
import { confetti } from "../confetti.js";

export default function () {
  const t = store.get().lastTrip || { fee: 4800, title: "Delivery", customer: "Customer", km: 10 };
  let stars = 0;
  const row = h("div.rate-stars", {}, ...[1, 2, 3, 4, 5].map((n) => h("button", { "aria-label": `${n} star${n > 1 ? "s" : ""}`, html: icon("star"), onclick: () => { stars = n; row.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i < n)); } })));
  setTimeout(() => confetti(), 500);
  return heroScreen({ mood: "green", back: false, kick: "Delivered", small: "you made", big: naira(t.fee),
    sub: `${t.title} · ${km(t.km)}. Money is in your balance.`,
    body: h("div.stack.gap-6", { style: { alignItems: "center" } }, h("div.fin", { html: sealOk() }), h("div.stack.gap-2.center", {}, h("h3", { text: `How was ${t.customer.split(" ")[0]}?` }), h("p.small.muted", { text: "Optional. Helps keep movers safe." })), row),
    footer: [button("Back to home", { onClick: () => go("/home", { replace: true }) })] });
}
