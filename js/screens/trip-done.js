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
  setTimeout(() => confetti(), 500);
  return heroScreen({ collapse: false, mood: "green", back: false, kick: "Delivered", small: "you made", big: naira(t.fee),
    sub: `${t.title} · ${km(t.km)}. Money is in your balance.`,
    body: h("div.stack.gap-6", { style: { alignItems: "center" } }, h("div.fin", { html: sealOk() }), h("div.stack.gap-2.center", {}, h("h3", { text: "Delivery complete" }), h("p.small.muted", { text: "Thank you. The customer has been told it was delivered." }))),
footer: [button("Back to home", { onClick: () => go("/home", { replace: true }) }), button("View wallet", { kind: "btn-ghost", onClick: () => go("/money", { replace: true }) })] });
}
