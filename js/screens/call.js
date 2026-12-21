import { h, html } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { heroScreen } from "../hero.js";
import { go } from "../router.js";

export default function (ctx) {
  const o = store.get().orders.active;
  let sec = 0, muted = false, spk = false;
  const t = h("div.hl-small", { style: { fontFamily: "var(--font-display)", color: "#fff" }, text: "Calling…" });
  const iv = setInterval(() => { sec++; if (sec > 2) t.textContent = `${String(Math.floor((sec - 2) / 60)).padStart(2, "0")}:${String((sec - 2) % 60).padStart(2, "0")}`; }, 1000);
  ctx.onCleanup(() => clearInterval(iv));
  const ctl = (ic, label, on) => { const b = h("button.stack.gap-2", { style: { alignItems: "center", color: "#fff", fontSize: "12px", fontWeight: 600 }, "aria-pressed": "false" }, h("span.icon-btn.on-ground", { style: { width: "64px", height: "64px" }, html: icon(ic) }), label); b.onclick = () => { const p = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(p)); b.firstChild.style.background = p ? "#fff" : ""; b.firstChild.style.color = p ? "var(--ink)" : ""; on?.(p); }; return b; };
  return heroScreen({ collapse: false, mood: "ink", back: false, bare: true, small: "calling", big: o?.customer.name || "Customer",
    body: h("div.stack", { style: { flex: 1, alignItems: "center", justifyContent: "space-between", padding: "24px 24px calc(32px + var(--safe-bottom))" } },
      h("div.stack.gap-4", { style: { alignItems: "center", marginTop: "24px" } }, h("div.avatar.avatar-lg.pulse", { style: { width: "120px", height: "120px", fontSize: "36px" }, text: (o?.customer.name || "C").split(" ").map((p) => p[0]).join("") }), t, h("div.small", { style: { color: "#cdbdb8" }, text: "Your number stays private" })),
      h("div.row.gap-6", {}, ctl("micoff", "Mute"), ctl("speaker", "Speaker"), h("button.stack.gap-2", { style: { alignItems: "center", color: "#fff", fontSize: "12px", fontWeight: 600 }, onclick: () => history.back() }, h("span.icon-btn", { style: { width: "64px", height: "64px", background: "var(--red)", color: "#fff" }, html: icon("hangup") }), "End")))
  });
}
