import { route, setGuard, start, go, currentPath } from "./router.js";
import * as store from "./store.js";
import "./theme.js";
import { icon } from "./icons.js";
import { h, html, toast } from "./ui.js";
import { demoNet } from "./api.js";
import { enablePullRefresh } from "./pull-refresh.js";
import { pushNewRequest, pushBankChanged, pushCustomerMessage, pushApproved } from "./push.js";

const AUTH_PATHS = ["/splash", "/welcome", "/signup", "/otp", "/login", "/forgot", "/forgot/otp", "/forgot/reset", "/signup/done"];

// Lazy screen loader. A missing module renders a placeholder so the shell keeps working while screens are built.
const screen = (file) => () =>
  import(`./screens/${file}.js`).catch((e) => {
    console.warn("screen failed", file, e);
    return { default: () => h("div.content", {}, h("h2", { text: file }), h("p.muted", { text: "Screen not built yet: " + e.message })) };
  });

const R = (p, f, o) => route(p, screen(f), o);

R("/splash", "splash");
R("/welcome", "welcome");
R("/signup", "signup");
R("/signup/done", "signup-done");
R("/otp", "otp");
R("/login", "login");
R("/forgot", "forgot");
R("/forgot/otp", "forgot-otp");
R("/forgot/reset", "forgot-reset");

R("/home", "home", { tabs: true });
R("/money", "money", { tabs: true });
R("/money/withdraw", "withdraw");
R("/money/transaction/:id", "transaction");
R("/activity", "activity", { tabs: true });
R("/activity/:id", "trip-detail");
R("/account", "account", { tabs: true });

R("/verify", "verify");
R("/verify/vehicle", "vehicle");
R("/verify/identity", "identity");
R("/verify/selfie", "selfie");
R("/verify/bank", "bank");
R("/verify/approved", "approved");
R("/suspended", "suspended");

R("/request/:id", "request");
R("/trip/:id", "trip");
R("/trip/:id/chat", "chat");
R("/trip/:id/call", "call");
R("/trip/:id/done", "trip-done");

R("/account/profile", "profile");
R("/account/vehicle", "vehicle-view");
R("/account/bank", "bank-view");
R("/account/ratings", "ratings");
R("/account/settings", "settings");
R("/account/password", "password");
R("/account/delete", "delete-account");
R("/help", "help");
R("/notifications", "notifications");
R("/account/documents", "documents");

let restoreChecked = false;
setGuard((path) => {
  const s = store.get();
  const p = path.split("?")[0];
  // Restore an in-progress trip on app launch (backend: GET /driver/active-order).
  if (!restoreChecked && s.session.loggedIn) {
    restoreChecked = true;
    const a = s.orders?.active;
    if (a && (p === "/" || p === "/home")) { setTimeout(() => toast("Picking up where you left off", { type: "info", title: "Trip restored" }), 400); return "/trip/" + a.id; }
  }
  if (p === "/" || p === "") return s.session.loggedIn ? "/home" : s.session.onboarded ? "/login" : "/splash";
  if (!s.session.loggedIn && !AUTH_PATHS.includes(p)) return s.session.onboarded ? "/login" : "/welcome";
  if (s.session.loggedIn && AUTH_PATHS.includes(p)) return "/home";
  if (s.session.loggedIn && s.account.standing === "suspended" && !["/suspended", "/help", "/account/delete"].includes(p)) return "/suspended";
  if (s.session.loggedIn && s.account.standing !== "suspended" && p === "/suspended") return "/home";
  return null;
});

// ---------- Tab bar ----------
const TABS = [
  { path: "/home", label: "Home", icon: "home" },
  { path: "/money", label: "Money", icon: "wallet" },
  { path: "/activity", label: "Activity", icon: "activity" },
  { path: "/account", label: "Account", icon: "user" },
];
const tabbar = document.getElementById("tabbar");
function paintTabs(path, visible) {
  tabbar.classList.toggle("hidden-tabs", !visible);
  const s = store.get();
  const needs = store.stepsView(s).some((x) => x.state === "needs_fixing");
  const unreadChat = Object.values(s.chatUnread || {}).reduce((a, b) => a + b, 0);
  const waiting = s.online && !s.orders.active ? s.orders.incoming.length : 0;
  const homeBadge = waiting + unreadChat;
  // While a trip is active a "Trip" tab appears in the middle of the bar. It opens the live trip screen (map, progress, handover).
  const act = s.orders.active;
  const tabs = act ? [...TABS.slice(0, 2), { path: "/trip/" + act.id, label: "Trip", icon: "nav", live: true }, ...TABS.slice(2)] : TABS;
  tabbar.replaceChildren(
    ...tabs.map((t) =>
      h("a", { href: "#" + t.path, "aria-current": path === t.path ? "page" : null }, html(icon(t.icon)), t.label, t.live ? h("span.badge.live", { "aria-label": "trip in progress" }) : null, t.path === "/account" && needs ? h("span.badge", { text: "!", "aria-label": "needs attention" }) : null, t.path === "/home" && homeBadge ? h("span.badge", { text: String(homeBadge), "aria-label": `${homeBadge} new` }) : null)
    )
  );
}
document.getElementById("app").addEventListener("route", (e) => {
  paintTabs(e.detail.path, e.detail.tabs);
  paintDemo();
});
store.subscribe(() => paintTabs(currentPath().split("?")[0], !tabbar.classList.contains("hidden-tabs")));

// ---------- Clock ----------
const tick = () => {
  const d = new Date();
  document.getElementById("clock").textContent = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};
tick();
setInterval(tick, 30000);

// ---------- Admin review simulation ----------
// Backend: an admin approves in the dashboard, the driver gets a push, account-status turns active.
// Here a timer plays the admin 20 seconds after everything is submitted (switch off in the demo panel).
let reviewTimer = null;
const watchReview = () => {
  const waiting = store.get().account.standing === "pending_review";
  if (waiting && demoNet.autoApprove && !reviewTimer) {
    reviewTimer = setTimeout(() => { reviewTimer = null; if (store.get().account.standing === "pending_review" && demoNet.autoApprove) pushApproved(); }, 20000);
  } else if (!waiting && reviewTimer) { clearTimeout(reviewTimer); reviewTimer = null; }
};
store.subscribe(watchReview);
watchReview();

// ---------- Trip requests ----------
// Backend: while the driver is online the app reports its location in the background. When an order is created the
// backend sends an FCM push (type NEW_ORDER). In the app it shows as an overlay card. With the app closed or in the
// background it shows as a system notification, and a tap opens the app. The driver does not need to stay on Home.
// Here a timer plays the backend: 8 seconds after going online with nothing pending, a request arrives.
let reqTimer = null;
const watchRequests = () => {
  const s = store.get();
  const idle = s.online && !s.orders.active && !s.orders.incoming.length && store.canGoOnline(s);
  if (idle && demoNet.autoRequests && !reqTimer) {
    reqTimer = setTimeout(() => { reqTimer = null; const x = store.get(); if (x.online && !x.orders.active && !x.orders.incoming.length && demoNet.autoRequests) pushNewRequest(); }, 8000);
  } else if (!idle && reqTimer) { clearTimeout(reqTimer); reqTimer = null; }
};
store.subscribe(watchRequests);
watchRequests();

// ---------- Demo panel ----------
const SCEN = [
  ["fresh", "First launch (onboarding)"],
  ["setup_new", "New driver, nothing done"],
  ["setup_vehicle_done", "Vehicle approved"],
  ["needs_fix", "ID rejected, needs fixing"],
  ["under_review", "All submitted, in review"],
  ["approved", "Just approved (celebration)"],
  ["active", "Active, orders waiting"],
  ["suspended", "Suspended"],
];
let activeScn = null;
function paintDemo() {
  const el = document.getElementById("demo");
  el.replaceChildren(
    h("h4", { text: "Demo controls" }),
    h("p.muted.small.mb-2", { text: "Jump to any account state. Everything is saved in this browser." }),
    ...SCEN.map(([id, label]) =>
      h("button.scn", { "aria-current": String(activeScn === id), onclick: () => { activeScn = id; store.applyScenario(id); location.hash = ""; go("/", { replace: true }); location.reload(); } }, label)
    ),
    h("div.divider"),
    h("label", {}, h("input", { type: "checkbox", checked: demoNet.offline, onchange: (e) => { demoNet.offline = e.target.checked; paintOffline(); } }), "Simulate offline"),
    h("button.scn", { onclick: () => { demoNet.failNext = true; } , text: "Fail next request" }),
    h("div.divider"),
    h("h4", { text: "Identity check (Dojah) results" }),
    h("button.scn", { onclick: () => { demoNet.idFail = "glare"; toast("Next ID read: glare", { type: "info" }); }, text: "Next ID read fails: glare" }),
    h("button.scn", { onclick: () => { demoNet.idFail = "expired"; toast("Next ID read: expired", { type: "info" }); }, text: "Next ID read fails: expired ID" }),
    h("button.scn", { onclick: () => { demoNet.faceFail = "nomatch"; toast("Next face check: no match", { type: "info" }); }, text: "Next face check fails: no match" }),
    h("button.scn", { onclick: () => { demoNet.faceFail = "sunglasses"; toast("Next face check: sunglasses", { type: "info" }); }, text: "Next face check fails: sunglasses" }),
    h("div.divider"),
    h("h4", { text: "Push and events" }),
    h("label", {}, h("input", { type: "checkbox", checked: demoNet.autoRequests, onchange: (e) => { demoNet.autoRequests = e.target.checked; watchRequests(); } }), "Requests arrive by themselves, 8 s after going online"),
    h("button.scn", { onclick: pushNewRequest, text: "New request arrives" }),
    h("button.scn", { onclick: () => pushCustomerMessage(), text: "Customer sends a message" }),
    h("button.scn", { onclick: pushBankChanged, text: "Bank account changed (security push)" }),
    h("div.divider"),
    h("h4", { text: "Play the admin" }),
    h("label", {}, h("input", { type: "checkbox", checked: demoNet.autoApprove, onchange: (e) => { demoNet.autoApprove = e.target.checked; watchReview(); } }), "Admin approves by itself, 20 s after submit"),
    h("button.scn", { onclick: pushApproved, text: "Approve all pending steps now" }),
    h("button.scn", { onclick: () => store.adminReject("documents", "Your ID photo was blurry. Retake it in good light."), text: "Reject identity (blurry)" }),
    h("button.scn", { onclick: () => store.update("account.standing", "suspended"), text: "Suspend account" }),
    h("div.divider"),
    h("button.scn", { onclick: () => { store.reset(); location.hash = "/splash"; location.reload(); }, text: "Reset everything" })
  );
}
paintDemo();

start(document.getElementById("app"));
// On Home, pulling to refresh also checks for new requests (backend: GET the nearby orders again).
enablePullRefresh(document.getElementById("app"), document.getElementById("phone"), () => { const x = store.get(); if (x.online && !x.orders.active && !x.orders.incoming.length) pushNewRequest(); });

// Ripple on every button press (from the reference)
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".btn");
  if (!b || b.disabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = b.getBoundingClientRect(), z = Math.max(r.width, r.height), i = document.createElement("span");
  i.className = "rip";
  i.style.cssText = `width:${z}px;height:${z}px;left:${e.clientX - r.left - z / 2}px;top:${e.clientY - r.top - z / 2}px`;
  b.append(i);
  setTimeout(() => i.remove(), 650);
});

// Offline bar (persistent while offline). Real device events plus the demo switch.
const bar = document.createElement("div");
bar.className = "offline-bar hidden";
bar.setAttribute("role", "status");
bar.style.cssText = "position:absolute;top:var(--safe-top);left:0;right:0;z-index:60";
bar.textContent = "You are offline. We will reconnect automatically.";
document.getElementById("phone").append(bar);
function paintOffline() { const off = demoNet.offline || !navigator.onLine; bar.classList.toggle("hidden", !off); document.getElementById("phone").classList.toggle("is-offline", off); }
window.addEventListener("online", paintOffline);
window.addEventListener("offline", paintOffline);
paintOffline();

// ---------- PWA ----------
// Installable app: manifest.webmanifest plus sw.js. The browser's install prompt is kept so Settings can offer an Install button.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch((e) => console.warn("service worker failed", e)));
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__installPrompt = e; document.dispatchEvent(new Event("installable")); });
addEventListener("appinstalled", () => { window.__installPrompt = null; document.dispatchEvent(new Event("installable")); toast("Installed. Open it from your home screen.", { type: "success", title: "Sonic Mover" }); });
