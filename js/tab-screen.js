// Hero header for the four tab screens: red ground, big headline, white sheet. Notification bell on the right.
import { h } from "./ui.js";
import { icon } from "./icons.js";
import * as store from "./store.js";
import { go } from "./router.js";
import { heroScreen } from "./hero.js";

export function tabScreen({ mood = "red", kick, small, big, sub, body, footer }) {
  const unread = store.get().notifications.filter((n) => !n.read).length;
  const bell = h("button.icon-btn.on-ground", { "aria-label": unread ? `Notifications, ${unread} unread` : "Notifications", html: icon("bell"), onclick: () => go("/notifications"), style: { position: "relative" } }, unread ? h("span", { style: { position: "absolute", top: "4px", right: "2px", minWidth: "18px", height: "18px", borderRadius: "9px", background: "#fff", color: "var(--red)", fontSize: "11px", fontWeight: 800, display: "grid", placeItems: "center", padding: "0 4px" }, text: unread > 9 ? "9+" : String(unread) }) : null);
  const root = heroScreen({ mood, kick, small, big, sub, back: false, right: bell, body, footer });
  collapseOnScroll(root);
  return root;
}

// Scroll effect: as the list scrolls up, the white sheet slides up and covers the headline. Scroll back to the top and the headline returns.
// The sheet is made H taller (H = headline height) so sliding it up never leaves a gap at the bottom. Position follows scrollTop, so it never fights the scroll.
function collapseOnScroll(root) {
  const text = root.querySelector(".hero-text"), sheet = root.querySelector(".sheet-card"), list = sheet?.querySelector(".content");
  if (!text || !sheet || !list) return;
  let H = 0;
  const apply = () => {
    const p = H ? Math.min(1, Math.max(0, list.scrollTop / H)) : 0;
    sheet.style.transform = `translateY(${-p * H}px)`;
    text.style.opacity = String(1 - p);
    text.style.transform = `translateY(${-p * 16}px) scale(${1 - p * 0.04})`;
    text.style.transformOrigin = "left top";
  };
  const measure = () => {
    const h = text.offsetHeight;
    if (!h || h === H) return;
    H = h;
    sheet.style.marginBottom = `-${H}px`;
    list.style.paddingBottom = `calc(var(--tabbar-h) + var(--safe-bottom) + 20px + ${H}px)`;
    apply();
  };
  list.addEventListener("scroll", apply, { passive: true });
  new ResizeObserver(measure).observe(text);
}
