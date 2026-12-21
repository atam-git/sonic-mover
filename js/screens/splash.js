import { h } from "../ui.js";
import { go } from "../router.js";
import * as store from "../store.js";
import { burstPath } from "../shapes.js";

export default function (ctx) {
  const t = setTimeout(() => go(store.get().session.onboarded ? "/login" : "/welcome", { replace: true }), 1500);
  ctx.onCleanup(() => clearTimeout(t));
  const root = h("div.stack", { "data-mood": "red", style: { flex: 1, alignItems: "center", justifyContent: "center", gap: "18px", position: "relative", overflow: "hidden" } },
    h("div", { html: `<svg class="bgburst" style="right:auto;left:50%;top:50%;width:420px;translate:-50% -50%" viewBox="-100 -100 200 200"><path d="${burstPath(14, 100, 62)}"/></svg>` }),
    h("img", { src: "assets/img/logo-white.png", alt: "Sonic", style: { height: "64px", animation: "pop .8s var(--ease) both", position: "relative" } }),
    h("p", { style: { color: "#fff", fontFamily: "var(--font-serif)", fontStyle: "italic", fontWeight: 600, fontSize: "1.4rem", position: "relative", animation: "up .7s .3s var(--out) both" }, text: "mover" }));
  return root;
}
