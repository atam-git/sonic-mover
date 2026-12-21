// Hero header for the four tab screens: red ground, big headline, white sheet. Notification bell on the right.
import { h } from "./ui.js";
import { icon } from "./icons.js";
import * as store from "./store.js";
import { go } from "./router.js";
import { heroScreen } from "./hero.js";

export function tabScreen({ mood = "red", kick, small, big, sub, body, footer }) {
  const unread = store.get().notifications.filter((n) => !n.read).length;
  const bell = h("button.icon-btn.on-ground", { "aria-label": unread ? `Notifications, ${unread} unread` : "Notifications", html: icon("bell"), onclick: () => go("/notifications"), style: { position: "relative" } }, unread ? h("span", { style: { position: "absolute", top: "4px", right: "2px", minWidth: "18px", height: "18px", borderRadius: "9px", background: "#fff", color: "var(--red)", fontSize: "11px", fontWeight: 800, display: "grid", placeItems: "center", padding: "0 4px" }, text: unread > 9 ? "9+" : String(unread) }) : null);
  return heroScreen({ mood, kick, small, big, sub, back: false, right: bell, body, footer });
}
