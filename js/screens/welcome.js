import { h, html, button } from "../ui.js";
import { icon } from "../icons.js";
import { go } from "../router.js";
import * as store from "../store.js";

const SLIDES = [
  { ic: "bolt", title: "Deliver on your schedule", text: "Go online when you want. Accept the trips that suit you." },
  { ic: "wallet", title: "Keep what you earn", text: "See every naira per trip and withdraw to your bank any time." },
  { ic: "shieldcheck", title: "Verified and trusted", text: "A quick one-time check keeps customers and movers safe." },
];

export default function () {
  let i = 0;
  const art = h("div.avatar.avatar-lg", { style: { background: "rgba(255,255,255,.2)", color: "#fff", width: "104px", height: "104px" } });
  const title = h("h1");
  const text = h("p");
  const dots = h("div.dots");
  const next = button("Continue", { kind: "btn-white", onClick: () => advance() });
  const paint = () => {
    const s = SLIDES[i];
    art.innerHTML = icon(s.ic, "ico-lg");
    title.textContent = s.title;
    text.textContent = s.text;
    dots.replaceChildren(...SLIDES.map((_, n) => h("i", { class: n === i ? "on" : "" })));
    next.lastChild.textContent = i === SLIDES.length - 1 ? "Get started" : "Continue";
  };
  const finish = () => { store.update("session.onboarded", true); go("/signup"); };
  const advance = () => (i < SLIDES.length - 1 ? (i++, paint()) : finish());
  const root = h("div.hero", { style: { backgroundImage: "url(assets/img/sign_in_screen.webp)", backgroundPosition: "32% 0%" } },
    h("div.row.between", { style: { position: "absolute", top: "calc(var(--safe-top) + 16px)", left: "24px", right: "24px", zIndex: 2 } },
      h("div.row.gap-2", { style: { alignItems: "center" }, "aria-label": "Sonic Mover" }, h("img", { src: "assets/img/logo-white.png", alt: "Sonic", style: { height: "34px", width: "auto" } }), h("span", { "aria-hidden": "true", style: { fontFamily: "var(--font-display, inherit)", fontStyle: "italic", fontWeight: 800, fontStretch: "125%", fontSize: "20px", letterSpacing: "0.02em", color: "#fff", textTransform: "uppercase", opacity: 0.95, borderLeft: "2px solid rgba(255,255,255,.55)", paddingLeft: "8px", lineHeight: 1 }, text: "Mover" })),
      h("button.btn.btn-sm.btn-ghost", { style: { color: "#fff" }, onclick: finish, text: "Skip" })),
    h("div.stack.gap-4", {}, title, text, dots,
      h("div.stack.gap-2.mt-4", {}, next,
        h("button.btn", { type: "button", style: { color: "#fff", background: "rgba(255,255,255,.14)", border: "2px solid rgba(255,255,255,.9)", fontWeight: 700 }, onclick: () => { store.update("session.onboarded", true); go("/login"); } }, "I already have an account"))));
  paint();
  return root;
}
