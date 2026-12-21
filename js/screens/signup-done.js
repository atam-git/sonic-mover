import { h, html, button } from "../ui.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { heroScreen } from "../hero.js";
import { sealOk } from "../shapes.js";

export default function () {
  return heroScreen({ collapse: false,
    mood: "red", back: false, kick: "Account created", small: "you dey in,", big: "welcome",
    sub: "Next we verify you in 4 short steps so you can start earning.",
    body: h("div.stack.gap-4", { style: { alignItems: "center", textAlign: "center" } }, h("div.fin", { html: sealOk() }), h("h2", { text: "You are in" }), h("p.muted", { text: "Pause and come back any time. Your progress is saved." })),
    footer: button("Set up my account", { onClick: () => { store.update("session", (s) => ({ ...s, onboarded: true, loggedIn: true })); go("/verify", { replace: true }); } }),
  });
}
