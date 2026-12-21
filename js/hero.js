// Hero layout: coloured mood ground + headline on top, white rounded sheet below. Borrowed from the "Sonic driver check" reference.
import { h, html } from "./ui.js";
import { icon } from "./icons.js";
import { burstPath } from "./shapes.js";

const LOGO = { red: "white", deep: "white", ink: "dark", cream: "color", green: "white" };

const words = (t) => t.split(" ").flatMap((w, i, a) => [h("span.w", { style: { "--i": i }, text: w }), ...(i < a.length - 1 ? [document.createTextNode(" ")] : [])]);

export function heroScreen({ mood = "red", kick, small, big, sub, back = true, onBack, right, body, footer, bare = false, scroll = true, topExtra, bareTop }) {
  const top = h("div.hero-top", {},
    back ? h("button.icon-btn.on-ground", { "aria-label": "Back", html: icon("back"), onclick: onBack || (() => history.back()) }) : h("img.logo", { src: `assets/img/logo-${LOGO[mood]}.png`, alt: "Sonic" }),
    back ? h("img.logo", { src: `assets/img/logo-${LOGO[mood]}.png`, alt: "Sonic", style: { height: "30px", opacity: 0.95 } }) : null,
    right || h("span", { style: { width: "44px" } }));
  const text = h("div.hero-text", {}, kick && h("span.kick", { text: kick }), small && h("span.hl-small", { text: small }), big && h("span.hl", {}, ...words(big)), sub && h("p", { text: sub }));
  const sheetKids = [scroll ? h("div.content.stack.gap-4", {}, body) : body, footer ? h("div.footer-bar", {}, footer) : null];
  const root = h("div.stack", { "data-mood": mood, style: { flex: 1, minHeight: 0, position: "relative" } },
    html(`<svg class="bgburst" viewBox="-100 -100 200 200" aria-hidden="true"><path d="${burstPath(14, 100, 62)}"/></svg>`),
    topExtra, top, text, bareTop, bare ? body : h("div.sheet-card", {}, ...sheetKids));
  return root;
}
