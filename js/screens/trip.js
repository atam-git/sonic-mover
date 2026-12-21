import { h, html, button, toast, sheet, confirmDialog, slideConfirm, otpInput, gateButton } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call } from "../api.js";
import { mapSvg, routePath } from "../map.js";
import { naira, km, mins } from "../format.js";
import { CANCEL_REASONS } from "../mock-data.js";

const STAGES = {
  to_pickup: { title: "Head to pickup", cta: "I have arrived at pickup", next: "at_pickup" },
  at_pickup: { title: "At pickup", cta: "Package picked up", next: "in_transit" },
  in_transit: { title: "On the way to drop-off", cta: "I have arrived at drop-off", next: "at_dropoff" },
  at_dropoff: { title: "Hand over the package", cta: "Complete delivery", next: "done" },
};
const ORDER = ["to_pickup", "at_pickup", "in_transit", "at_dropoff"];

export default function (ctx) {
  const root = h("div", { style: { position: "absolute", inset: 0 } });
  const mapEl = h("div.map-wrap");
  const top = h("div.home-top");
  const card = h("div.sheet-card", { style: { position: "absolute", left: 0, right: 0, bottom: 0, maxHeight: "72%", boxShadow: "0 -20px 50px -20px rgba(60,0,4,.45)" } });
  root.append(mapEl, top, card);
  const act = () => store.get().orders.active;
  // Bottom sheet with two heights. Drag the handle down to see more map, up for the details. A tap toggles too.
  let peek = false;
  const etaChip = h("div.eta-chip");
  const setPeek = (v) => { peek = v; card.classList.toggle("peek", peek); handle.setAttribute("aria-label", peek ? "Show trip details" : "Show more map"); handle.setAttribute("aria-expanded", String(!peek)); };
  const handle = h("button.grabber", { type: "button", "aria-label": "Show more map" }, h("i"));
  let y0 = null, moved = 0;
  handle.addEventListener("pointerdown", (e) => { y0 = e.clientY; moved = 0; handle.setPointerCapture(e.pointerId); });
  handle.addEventListener("pointermove", (e) => { if (y0 !== null) moved = e.clientY - y0; });
  handle.addEventListener("pointerup", () => { if (y0 === null) return; if (moved > 30) setPeek(true); else if (moved < -30) setPeek(false); else setPeek(!peek); y0 = null; });
  handle.addEventListener("pointercancel", () => { y0 = null; });
  // Map buttons ride on top of the sheet
  const openMaps = () => {
    const o = act();
    if (!o) return;
    const goal = (o.stage === "to_pickup" || o.stage === "at_pickup") ? o.pickup : o.dropoff;
    const q = encodeURIComponent(`${goal.label}, ${goal.address || "Lagos"}`);
    const app = store.get().settings.navApp;
    window.open(app === "waze" ? `https://waze.com/ul?q=${q}&navigate=yes` : `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=driving`, "_blank", "noopener");
  };
  const ctrls = h("div.map-ctrls", {}, etaChip,
    h("div.row.gap-2", {}, h("button.icon-btn.raised", { "aria-label": "Centre on me", html: icon("pin"), onclick: () => { paintMap(); toast("Centred on your location", { type: "info", ms: 1200 }); } }),
      h("button.btn.btn-primary.btn-sm", { type: "button", onclick: openMaps }, html(icon("nav", "ico-sm")), "Navigate")));
  new ResizeObserver(() => { ctrls.style.bottom = card.offsetHeight + 12 + "px"; }).observe(card);
  root.append(ctrls);
  if (!act()) { setTimeout(() => go("/home", { replace: true }), 0); return h("div"); }
  let vendorOk = false, timers = [], lastUnread = 0;
  ctx.onCleanup(() => timers.forEach(clearTimeout));

  // Live position. Moves along the leg while the driver heads to pickup or drop-off. Backend: location goes to Firestore every few seconds.
  const START = { x: 45, y: 52 };
  let t = 0, lastStage = null;
  const leg = (o) => o.stage === "to_pickup" ? { a: START, b: o.pickup, km: 3.2 } : o.stage === "in_transit" ? { a: o.pickup, b: o.dropoff, km: o.distance_km } : null;
  const here = (o) => { const l = leg(o); if (l) return { x: l.a.x + (l.b.x - l.a.x) * t, y: l.a.y + (l.b.y - l.a.y) * t }; return o.stage === "at_pickup" ? o.pickup : o.stage === "at_dropoff" ? o.dropoff : START; };
  const paintMap = () => {
    const o = act();
    if (!o) return;
    if (o.stage !== lastStage) { lastStage = o.stage; t = 0; }
    const toPickup = o.stage === "to_pickup" || o.stage === "at_pickup";
    const target = toPickup ? o.pickup : o.dropoff;
    const me = here(o);
    mapEl.innerHTML = mapSvg({ me, pins: [{ x: o.pickup.x, y: o.pickup.y, color: "#17110f", label: "Pickup" }, { x: o.dropoff.x, y: o.dropoff.y, color: "#ed1b24", label: "Drop-off" }], route: routePath(me, target) });
    const l = leg(o);
    if (l) { const left = l.km * (1 - t); etaChip.replaceChildren(html(icon("clock", "ico-sm")), h("b", { text: `${Math.max(1, Math.round(left * 2.4))} min` }), h("span", { text: `${left.toFixed(1)} km` })); }
    else etaChip.replaceChildren(html(icon("pin", "ico-sm")), h("b", { text: o.stage === "at_pickup" ? "At pickup" : "At drop-off" }));
  };
  const iv = setInterval(() => { const o = act(); if (o && leg(o) && t < 0.92) { t += 0.05; paintMap(); } }, 2000);
  ctx.onCleanup(() => clearInterval(iv));

  const paint = () => {
    const o = act();
    if (!o) return;
    const vendor = o.type === "VENDOR";
    const unread = store.get().chatUnread?.[o.id] || 0;
    const st = STAGES[o.stage];
    const toPickup = o.stage === "to_pickup" || o.stage === "at_pickup";
    const target = toPickup ? o.pickup : o.dropoff;
    paintMap();
    top.replaceChildren(
      h("button.icon-btn.raised", { "aria-label": "Back to home", html: icon("back"), onclick: () => go("/home") }),
      h("div.online-pill.grow", {}, h("span.dot-live.on"), h("span.grow", { text: st.title })),
      h("button.icon-btn.raised", { "aria-label": "Open in Maps", html: icon("nav"), onclick: () => toast("Opens your maps app", { type: "info" }) }));
    const idx = ORDER.indexOf(o.stage);
    const prog = h("div.stepper-top", { style: { padding: "0" } }, ...ORDER.map((_, i) => h("i", { class: i < idx ? "done" : i === idx ? "now" : "" })));
    const kids = [h("div.row.between", {}, h("div", {}, h("div.tiny.muted.bold", { text: toPickup ? "PICKUP" : "DROP-OFF" }), h("div.bold", { style: { color: "var(--ink)", fontSize: "1.1rem" }, text: target.label }), h("div.small.muted", { text: target.address })), h("div", { style: { textAlign: "right" } }, h("div.big-amount", { style: { fontSize: "1.4rem" }, text: naira(o.fee) }), h("div.tiny.muted", { text: `${km(o.distance_km)} · ${mins(o.eta_min)}` }))), prog,
      h("div.row.gap-3", {}, h("div.avatar", { text: o.customer.name.split(" ").map((p) => p[0]).join("") }), h("div.grow", {}, h("div.bold", { style: { color: "var(--ink)" }, text: o.customer.name }), h("div.small.muted", { text: vendor ? "Vendor order" : "Package" })),
        h("button.icon-btn.raised", { "aria-label": unread ? `Chat, ${unread} new message${unread > 1 ? "s" : ""}` : "Chat", html: icon("chat"), style: { position: "relative" }, onclick: () => go(`/trip/${o.id}/chat`) }, unread ? h("span", { style: { position: "absolute", top: "-2px", right: "-2px", minWidth: "20px", height: "20px", borderRadius: "10px", background: "var(--red)", color: "#fff", fontSize: "11px", fontWeight: 700, display: "grid", placeItems: "center", padding: "0 5px", boxShadow: "0 0 0 2px #fff" }, text: String(unread) }) : null), h("button.icon-btn.raised", { "aria-label": "Call", html: icon("phone"), onclick: () => go(`/trip/${o.id}/call`) })),
      h("div.card", { style: { background: "var(--field)", boxShadow: "none" } }, h("div.bold", { text: o.title }), h("div.small.muted", { text: o.note }))];
    if (o.stage === "at_pickup" && vendor && !vendorOk) {
      kids.push(h("div.banner.banner-warning", {}, html(icon("clock", "ico-sm")), "Waiting for the vendor to confirm handover."));
      timers.push(setTimeout(() => { vendorOk = true; toast("Vendor confirmed handover", { type: "success" }); paint(); }, 2200));
    } else if (o.stage === "at_dropoff") {
      kids.push(h("div.stack.gap-3", {}, h("div.small.bold", { text: "Ask the customer for their 4 digit code" }), codeBox()));
    } else {
      const sl = slideConfirm(st.cta, async () => { await call(() => {}, { ms: 500 }); store.update("orders.active.stage", st.next); vendorOk = false; paint(); });
      kids.push(sl);
    }
    kids.push(h("button.btn.btn-ghost", { onclick: cancel, text: "Cancel delivery" }));
    kids[2]?.classList.add("more"); kids[3]?.classList.add("more"); kids.at(-1).classList.add("more");
    card.classList.toggle("peek", peek);
    card.replaceChildren(handle, h("div.content.stack.gap-4", { style: { padding: "20px 24px 8px" } }, ...kids.slice(0, -1)), h("div.footer-bar", { style: { padding: "0 24px calc(14px + var(--safe-bottom))" } }, kids.at(-1)));
  };

  function codeBox() {
    const wrap = h("div.stack.gap-3");
    let proof = false;
    const otp = otpInput(4, () => {});
    const proofBtn = h("button.photo-slot", { style: { aspectRatio: "auto", height: "64px", flexDirection: "row" }, onclick: async () => { await call(() => {}, { ms: 500 }); proof = true; paint2(); } });
    const paint2 = () => { proofBtn.className = "photo-slot" + (proof ? " filled" : ""); proofBtn.style.aspectRatio = "auto"; proofBtn.style.height = "64px"; proofBtn.style.flexDirection = "row"; proofBtn.replaceChildren(html(icon(proof ? "check" : "camera")), proof ? "Proof photo added" : "Add proof photo (optional)"); };
    paint2();
    const err = h("div.small", { style: { color: "var(--red)", minHeight: "18px", fontWeight: 600 } });
    const done = button("Complete delivery", { onClick: async () => {
      if (otp.value.length < 4) { err.textContent = "Enter all 4 digits"; return; }
      await call(() => { if (otp.value !== "4821") throw new Error("bad"); }).catch(() => { otp.error(); err.textContent = "That code is not right. Ask the customer again."; throw 0; }).then(() => {
        const o = act();
        store.set((st) => ({ ...st, wallet: { ...st.wallet, balance: st.wallet.balance + o.fee, total_credit: st.wallet.total_credit + o.fee }, transactions: [{ id: "t" + Date.now(), kind: "earning", label: "Delivery " + o.id, amount: o.fee, at: new Date().toISOString(), status: "completed" }, ...(st.transactions || [])], orders: { ...st.orders, active: null, history: [{ id: o.id, type: o.type, title: o.title, status: "DELIVERED", fee: o.fee, distance_km: o.distance_km, at: new Date().toISOString(), pickup: o.pickup.label, dropoff: o.dropoff.label, rating: null }, ...st.orders.history] } }));
        store.update("lastTrip", { id: o.id, fee: o.fee, title: o.title, customer: o.customer.name, km: o.distance_km });
        go(`/trip/${o.id}/done`, { replace: true });
      }).catch(() => {});
    } });
    gateButton(done, () => otp.value.length === 4);
    wrap.append(otp.el, err, h("p.tiny.muted.center", { text: "Demo code: 4821" }), proofBtn, done);
    return wrap;
  }

  async function cancel() {
    const r = await sheet({ title: "Cancel this delivery?", build: ({ body, setFoot, close }) => {
      let reason = null;
      body.append(h("p.muted.mb-4", { text: "Cancelling after pickup can affect your account. Tell us why." }), ...CANCEL_REASONS.map((x) => h("button.option", { role: "option", onclick: (e) => { reason = x; body.querySelectorAll(".option").forEach((b) => b.setAttribute("aria-selected", String(b === e.currentTarget))); go_.disabled = false; } }, x)));
      const go_ = button("Cancel delivery", { kind: "btn-danger", disabled: true, onClick: () => close(reason) });
      setFoot(go_, button("Keep delivering", { kind: "btn-ghost", onClick: () => close(null) }));
    } });
    if (!r) return;
    const o = act();
    store.set((st) => ({ ...st, orders: { ...st.orders, active: null, history: [{ id: o.id, type: o.type, title: o.title, status: "CANCELLED", fee: 0, distance_km: 0, at: new Date().toISOString(), pickup: o.pickup.label, dropoff: o.dropoff.label }, ...st.orders.history] } }));
    toast("Delivery cancelled", { type: "info" });
    go("/home", { replace: true });
  }

  paint();
  ctx.onCleanup(store.subscribe(() => { if (store.get().orders.active) { const u = store.get().chatUnread?.[act().id] || 0; if (u !== lastUnread) { lastUnread = u; paint(); } } }));
  return root;
}
