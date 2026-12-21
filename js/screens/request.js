import { h, html, button, toast, pageHeader } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { call } from "../api.js";
import { mapSvg, routePath } from "../map.js";
import { naira, km, mins } from "../format.js";

// PACKAGE: bid or counter-offer, customer picks. VENDOR: fixed fee, first accept wins.
export default function (ctx) {
  const s = store.get();
  const o = s.orders.incoming.find((x) => x.id === ctx.params.id);
  if (!o) { setTimeout(() => go("/home", { replace: true }), 0); return h("div"); }
  const vendor = o.type === "VENDOR";
  let offer = vendor ? o.fixed_fee : o.customer_offer;
  const left = { v: o.expires_in };
  const bar = h("i", { style: { width: "100%", transition: `width ${o.expires_in}s linear` } });
  setTimeout(() => (bar.style.width = "0%"), 50);
  const timer = setInterval(() => { if (--left.v <= 0) { clearInterval(timer); toast("This request expired", { type: "warning" }); store.update("orders.incoming", (l) => l.filter((x) => x.id !== o.id)); go("/home", { replace: true }); } }, 1000);
  ctx.onCleanup(() => clearInterval(timer));
  const diff = h("div.small.muted.center", { text: "Customer's offer" });
  const map = h("div.map-strip", { html: mapSvg({ pins: [{ x: o.pickup.x, y: o.pickup.y, color: "#17110f", label: "Pickup" }, { x: o.dropoff.x, y: o.dropoff.y, color: "#ed1b24", label: "Drop-off" }], route: routePath(o.pickup, o.dropoff) }) });
  // Frame the map on the two pins so neither is cut off.
  const svg = map.querySelector("svg");
  if (svg) {
    const { pickup: a, dropoff: b } = o, ratio = 2.6;
    let hh = Math.max((Math.abs(a.y - b.y)) + 26, (Math.abs(a.x - b.x) + 30) / ratio, 24);
    const ww = hh * ratio;
    svg.setAttribute("viewBox", `${(a.x + b.x) / 2 - ww / 2} ${(a.y + b.y) / 2 - hh / 2} ${ww} ${hh}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  }
  const accept = button(vendor ? `Accept ${naira(offer)}` : "Send my offer", { onClick: async () => {
    clearInterval(timer);
    await call(() => {}, { ms: 700 });
    if (vendor) {
      toast("Order is yours", { type: "success", title: "Accepted" });
      startTrip(o, offer);
    } else {
      await waiting(o, offer);
    }
  } });
  const decline = button("Decline", { kind: "btn-ghost", onClick: async () => { store.update("orders.incoming", (l) => l.filter((x) => x.id !== o.id)); go("/home", { replace: true }); } });
  const price = vendor ? h("div.center.stack.gap-2", {}, h("div.big-amount", { text: naira(offer) }), h("div.small.muted", { text: "Fixed fee. First mover to accept gets it." })) :
      h("div.stack.gap-3", {}, h("div.small.bold.center", { text: "Your price" }), h("div.stepper", {}, h("button.round", { "aria-label": "Lower", text: "−", onclick: () => step(-100) }), h("div.amount", { text: naira(offer) , id: "amt" }), h("button.round", { "aria-label": "Raise", text: "+", onclick: () => step(100) })), diff);
  const info = h("div.stack.gap-4", { style: { padding: "16px 24px" } }, price,
    h("div.row.between", {}, h("span.chip." + (vendor ? "chip-action" : "chip-info"), {}, html(icon(vendor ? "store" : "box")), vendor ? "Vendor order" : "Package"), h("span.small.muted", { text: `${km(o.distance_km)} · ${mins(o.eta_min)}` })),
    h("div.route", {}, h("div.stop", {}, h("div.dot.pick", { html: icon("dot") }), h("div", {}, h("div.lbl", { text: "Pickup" }), h("div.addr", { text: o.pickup.label }), h("div.small.muted", { text: o.pickup.address }))), h("div.stop", {}, h("div.dot.drop", { html: icon("pin") }), h("div", {}, h("div.lbl", { text: "Drop-off" }), h("div.addr", { text: o.dropoff.label }), h("div.small.muted", { text: o.dropoff.address })))),
    h("div.card", { style: { background: "var(--field)", boxShadow: "none" } }, h("div.bold", { style: { color: "var(--ink)" }, text: o.title }), h("div.small.muted", { text: o.note }), h("div.tiny.muted.mt-2", { text: ` ${o.customer.name}` })));
  const amtEl = info.querySelector("#amt");
  const stepFix = (d) => { offer = Math.max(500, offer + d); if (amtEl) amtEl.textContent = naira(offer); diff.textContent = offer === o.customer_offer ? "Customer's offer" : offer > o.customer_offer ? `${naira(offer - o.customer_offer)} above their offer` : `${naira(o.customer_offer - offer)} below their offer`; };
  info.querySelectorAll(".round").forEach((b, i) => (b.onclick = () => stepFix(i ? 100 : -100)));
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "New request", right: h("span.chip.chip-action", { text: "Expires soon" }) }), map, h("div.countdown", {}, bar), h("div.content", { style: { padding: 0 } }, info), h("div.footer-bar", {}, accept, decline));
}

async function waiting(o, offer) {
  const { sheet } = await import("../ui.js");
  const res = await sheet({ title: "Offer sent", dismissible: false, build: ({ body, setFoot, close }) => {
    body.append(h("div.center.stack.gap-3", { style: { alignItems: "center", padding: "10px 0" } }, h("div.avatar.avatar-lg.pulse", { style: { background: "var(--blush)", color: "var(--red)" }, html: icon("clock", "ico-lg") }), h("h3", { text: `Waiting for ${o.customer.name.split(" ")[0]}` }), h("p.muted", { text: `Your offer ${naira(offer)} is with the customer. They pick one mover, then pay.` })));
    setFoot(button("Withdraw offer", { kind: "btn-ghost", onClick: () => close("withdraw") }));
    setTimeout(() => close("chosen"), 3200);
  } });
  if (res === "withdraw") { toast("Offer withdrawn"); return go("/home", { replace: true }); }
  toast("Customer chose you and paid", { type: "success", title: "You got the trip" });
  startTrip(o, offer);
}

function startTrip(o, fee) {
  store.set((st) => ({ ...st, orders: { ...st.orders, incoming: st.orders.incoming.filter((x) => x.id !== o.id), active: { ...o, fee, stage: "to_pickup" } } }));
  go("/trip/" + o.id, { replace: true });
}
