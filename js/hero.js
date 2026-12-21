// Hero layout: coloured mood ground + headline on top, white rounded sheet below. Borrowed from the "Sonic driver check" reference.
import { h, html } from "./ui.js";
import { icon } from "./icons.js";
import { burstPath } from "./shapes.js";

const LOGO = { red: "white", deep: "white", ink: "dark", cream: "color", green: "white" };

const words = (t) => t.split(" ").flatMap((w, i, a) => [h("span.w", { style: { "--i": i }, text: w }), ...(i < a.length - 1 ? [document.createTextNode(" ")] : [])]);

export function heroScreen({ mood = "red", kick, small, big, sub, back = true, onBack, right, body, footer, bare = false, scroll = true, collapse = true, topExtra, bareTop }) {
  const top = h("div.hero-top", {},
    back ? h("button.icon-btn.on-ground", { "aria-label": "Back", html: icon("back"), onclick: onBack || (() => history.back()) }) : h("img.logo", { src: `assets/img/logo-${LOGO[mood]}.png`, alt: "Sonic" }),
    back ? h("img.logo", { src: `assets/img/logo-${LOGO[mood]}.png`, alt: "Sonic", style: { height: "30px", opacity: 0.95 } }) : null,
    right || h("span", { style: { width: "44px" } }));
  const text = h("div.hero-text", {}, kick && h("span.kick", { text: kick }), small && h("span.hl-small", { text: small }), big && h("span.hl", {}, ...words(big)), sub && h("p", { text: sub }));
  const sheetKids = [scroll ? h("div.content.stack.gap-4", {}, body) : body, footer ? h("div.footer-bar", {}, footer) : null];
  const root = h("div.stack", { "data-mood": mood, style: { flex: 1, minHeight: 0, position: "relative" } },
    html(`<svg class="bgburst" viewBox="-100 -100 200 200" aria-hidden="true"><path d="${burstPath(14, 100, 62)}"/></svg>`),
    topExtra, top, text, bareTop, bare ? body : h("div.sheet-card", {}, ...sheetKids));
  if (!bare && scroll && collapse) collapseOnScroll(root);
  return root;
}

// Scroll effect: as the content scrolls up, the white sheet slides up and covers the headline. Scroll back to the top and it returns.
// The sheet is made H taller (H = headline height) so sliding it up never leaves a gap at the bottom. A footer bar is moved the
// other way so it stays put at the bottom of the screen. Position follows scrollTop, so it never fights the scroll.
function collapseOnScroll(root) {
  const text = root.querySelector(":scope > .hero-text"), sheet = root.querySelector(":scope > .sheet-card");
  const list = sheet?.querySelector(":scope > .content"), foot = sheet?.querySelector(":scope > .footer-bar");
  const bar = root.querySelector(":scope > .stepper-top"); // the step progress bar rides up with the sheet
  if (!text || !list) return;
  let H = 0, pad = null;
  const apply = () => {
    const p = H ? Math.min(1, Math.max(0, list.scrollTop / H)) : 0;
    sheet.style.transform = `translateY(${-p * H}px)`;
    if (bar) bar.style.transform = `translateY(${-p * H}px)`;
    if (foot) foot.style.transform = `translateY(${-(1 - p) * H}px)`;
    text.style.opacity = String(1 - p);
    text.style.transform = `translateY(${-p * 16}px) scale(${1 - p * 0.04})`;
    text.style.transformOrigin = "left top";
  };
  const measure = () => {
    const hh = text.offsetHeight;
    if (!hh || hh === H) return;
    if (pad === null) pad = parseFloat(getComputedStyle(list).paddingBottom) || 0;
    H = hh;
    sheet.style.marginBottom = `-${H}px`;
    list.style.paddingBottom = `${pad + H}px`;
    if (foot) foot.style.position = "relative", foot.style.zIndex = "2";
    apply();
  };
  list.addEventListener("scroll", apply, { passive: true });
  new ResizeObserver(measure).observe(text);
}
