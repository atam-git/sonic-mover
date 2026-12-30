import { avatarProps } from "../avatar.js";
import { h, html, button, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { tabScreen } from "../tab-screen.js";
import { initials } from "../format.js";
import { STEPS, nextStep } from "../verify-meta.js";
import { openBadge } from "../badge.js";

const row = (ic, title, sub, href, tint, right) => h("button.list-row", { onclick: () => go(href) }, h("div.lead" + (tint ? ".tint-" + tint : ""), { html: icon(ic) }), h("div.grow", {}, h("div.title", { text: title }), sub && h("div.sub", { text: sub })), right || html(icon("chevron", "ico-sm chev")));

export default function (ctx) {
  const s = store.get();
  const d = s.driver;
  const { done, total } = store.progress(s);
  const next = nextStep(s);
  const st = s.account.standing;
  const pass = h("div.stack", { style: { alignItems: "center", gap: "10px" } },
    h("div.avatar.avatar-lg", { ...avatarProps(), style: { border: "4px solid #fff", boxShadow: "0 10px 24px -8px rgba(60,0,4,.4)" } }),
    h("div.stat-grid", { style: { width: "100%" } }, ...[[d.trips, "Trips"], ["★ " + d.rating, "Rating"], [new Date(d.since).getFullYear(), "Mover since"]].map(([v, l]) => h("div.stat", {}, h("b", { text: String(v) }), h("span", { text: l })))));
  const verifyRow = st === "active" ? row("shieldcheck", "Verified mover", "All 4 steps done", "/verify", "success", h("span.chip.chip-success", { text: "Verified" }))
    : row("shield", st === "pending_review" ? "Verification in review" : "Finish verification", st === "action_required" ? "One step needs fixing" : `${done} of ${total} steps done`, "/verify", st === "action_required" ? "danger" : "action", h("span.chip." + (st === "pending_review" ? "chip-warning" : st === "action_required" ? "chip-danger" : "chip-action"), { text: st === "pending_review" ? "In review" : st === "action_required" ? "Fix" : "Continue" }));
  const logout = async () => { const ok = await confirmDialog({ title: "Log out?", message: "You will go offline and stop receiving requests.", confirmLabel: "Log out", icon: "logout" }); if (ok) { store.set((x) => ({ ...x, online: false, session: { ...x.session, loggedIn: false } })); go("/login", { replace: true }); } };
  return tabScreen({ kick: d.name, small: "hi there,", big: d.first_name, body: h("div.stack.gap-4", {},
    pass,
    h("div.list", {}, verifyRow, st === "active" ? h("button.list-row", { onclick: openBadge }, h("div.lead.tint-action", { html: icon("share") }), h("div.grow", {}, h("div.title", { text: "Share my badge" }), h("div.sub", { text: "Post your verified flyer" })), html(icon("chevron", "ico-sm chev"))) : null),
    h("div.section-title", { style: { margin: "4px 0 0" }, text: "Your details" }),
    h("div.list", {}, row("user", "Profile", d.email, "/account/profile"), row("car", "Vehicle", s.vehicle.type ? [s.vehicle.brand, s.vehicle.model, s.vehicle.plate].filter(Boolean).join(" · ") || "Public transport" : "Not added yet", "/account/vehicle"), row("bank", "Bank account", s.bank.bank_name ? `${s.bank.bank_name} ••••${s.bank.account_number.slice(-4)}` : "Not added yet", "/account/bank"), row("id", "Identity documents", "Status and history", "/account/documents")),
    h("div.section-title", { style: { margin: "4px 0 0" }, text: "More" }),
    h("div.list", {}, row("star", "Ratings and reviews", `${d.rating} from ${d.rating_count} reviews`, "/account/ratings"), row("settings", "Settings", "Sound, notifications, maps", "/account/settings"), row("help", "Help and support", "FAQ, call or email us", "/help")),
    h("div.list", {}, row("lock", "Change password", null, "/account/password"), h("button.list-row", { onclick: logout }, h("div.lead", { html: icon("logout") }), h("div.grow", {}, h("div.title", { text: "Log out" })))),
    h("button.btn.btn-ghost", { style: { color: "var(--red)" }, onclick: () => go("/account/delete"), text: "Delete my account" }),
    h("p.tiny.muted.center", { text: "Sonic Mover prototype · v2.0" })) });
}
