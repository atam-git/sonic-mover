import { avatarProps } from "../avatar.js";
import { h, html, button, toast, sheet, dialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { mapSvg, routePath } from "../map.js";
import { statusCard } from "../status-card.js";
import { go } from "../router.js";
import { naira, km, mins, greeting, initials } from "../format.js";
import { freshOrders } from "../mock-data.js";
import { call } from "../api.js";
import { nextStep, STEPS } from "../verify-meta.js";

export default function (ctx) {
  const root = h("div", { style: { position: "absolute", inset: 0 } });
  const mapEl = h("div.map-wrap");
  const top = h("div.home-top");
  const bottom = h("div.home-bottom");
  root.append(mapEl, top, bottom);
  let offsets = [];

  const toggleOnline = async () => {
    const s = store.get();
    if (!store.canGoOnline(s)) {
      const next = nextStep(s);
      const pend = s.account.standing === "pending_review";
      return sheet({ title: "You cannot go online yet", build: ({ body, setFoot, close }) => {
        body.append(h("p.mb-4", { text: pend ? "We are still reviewing your details. You will be able to go online as soon as you are approved." : "Finish verification first. It keeps customers and movers safe." }),
          ...store.stepsView(s).map((x) => h("div.row.gap-3.mb-2", {}, html(icon(x.state === "verified" ? "shieldcheck" : x.state === "under_review" ? "clock" : x.state === "needs_fixing" ? "alert" : "dot", "ico-sm")), h("span", { class: x.state === "verified" ? "" : "bold", text: STEPS[x.id].title }))));
        setFoot(button(pend ? "See status" : next?.state === "needs_fixing" ? "Fix now" : "Continue setup", { onClick: () => { close(); go("/verify"); } }), button("Not now", { kind: "btn-ghost", onClick: close }));
      } });
    }
    if (!s.online && s.permissions.location !== "granted") {
      const ok = await locationSheet();
      if (!ok) return;
    }
    await call(() => {}, { ms: 400 });
    store.set((st) => ({ ...st, online: !st.online, orders: !st.online && !st.orders.incoming.length ? { ...st.orders, ...freshOrders() , history: st.orders.history.length ? st.orders.history : freshOrders().history } : st.orders }));
  };

  const paint = () => {
    const s = store.get();
    const { incoming } = s.orders;
    const active = s.orders.active;
    const showReq = s.online && incoming.length && !active;
    const first = incoming[0];
    mapEl.innerHTML = mapSvg({ me: { x: 45, y: 52 }, pins: showReq ? [{ x: first.pickup.x, y: first.pickup.y, color: "#0f1222" }] : [], route: showReq ? routePath({ x: 45, y: 52 }, first.pickup) : null });
    top.replaceChildren(
      h("button.avatar.avatar-md", { onclick: () => go("/account"), "aria-label": "Account", style: { width: "48px", height: "48px", boxShadow: "var(--shadow-2)" }, ...avatarProps(s) }),
      h("div.online-pill.grow", {}, h("span.dot-live" + (s.online ? ".on" : "")), h("span.grow", { text: s.online ? "You are online" : "You are offline" }),
        h("button.switch", { role: "switch", "aria-checked": String(s.online), "aria-label": "Go online", onclick: toggleOnline })),
      h("button.icon-btn.raised", { "aria-label": "Notifications", html: icon("bell"), onclick: () => go("/notifications") }));
    const kids = [];
    const card = statusCard();
    if (card) kids.push(card);
    if (active) kids.push(h("button.card", { style: { textAlign: "left", width: "100%" }, onclick: () => go("/trip/" + active.id) }, h("div.row.gap-3", {}, html(icon("nav")), h("div.grow", {}, h("b", { text: "Trip in progress" }), h("div.small.muted", { text: active.title })), html(icon("chevron", "ico-sm")))));
    else if (showReq) {
      kids.push(requestCard(incoming[0]));
      if (incoming.length > 1) kids.push(h("button.chip.chip-dark", { style: { alignSelf: "center", minHeight: "34px", padding: "0 14px", boxShadow: "var(--shadow-2)" }, onclick: () => store.update("orders.incoming", (l) => [...l.slice(1), l[0]]), text: `${incoming.length - 1} more nearby · tap to switch` }));
    }
    else if (s.online) kids.push(h("div.card.row.gap-3", {}, h("div.avatar.pulse", { html: icon("search"), style: { background: "var(--action-tint)", color: "var(--action-press)" } }), h("div.grow", {}, h("b", { text: "Looking for trips" }), h("div.small.muted", { text: "You can leave this screen. We will alert you." }))));
    else if (store.canGoOnline(s)) kids.push(h("div.card.stack.gap-2", {}, h("div.muted.small", { text: greeting() + ", " + s.driver.first_name }), h("div.bold", { text: "Go online to receive trips" })));
    bottom.replaceChildren(...kids);
  };

  const requestCard = (o) => h("button.request-card.stack.gap-3", { style: { textAlign: "left", width: "100%" }, onclick: () => go("/request/" + o.id) },
    h("div.row.between", {}, h("span.chip." + (o.type === "VENDOR" ? "chip-action" : "chip-info"), {}, html(icon(o.type === "VENDOR" ? "store" : "box")), o.type === "VENDOR" ? "Vendor order" : "Package"), h("b.big-amount", { style: { fontSize: "1.5rem" }, text: naira(o.type === "VENDOR" ? o.fixed_fee : o.customer_offer) })),
    h("div.route", {}, h("div.stop", {}, h("div.dot.pick", { html: icon("dot") }), h("div", {}, h("div.addr", { text: o.pickup.label }))), h("div.stop", {}, h("div.dot.drop", { html: icon("pin") }), h("div", {}, h("div.addr", { text: o.dropoff.label })))),
    h("div.row.between.small.muted", {}, h("span", { text: `${km(o.distance_km)} · ${mins(o.eta_min)}` }), h("b", { style: { color: "var(--action-press)" }, text: "View request" })));

  paint();
  ctx.onCleanup(store.subscribe(paint));
  setTimeout(maybeApproval, 500);
  function maybeApproval() {
    const s = store.get();
    if (s.account.standing === "active" && s.account.approval?.show_modal) go("/verify/approved");
  }
  return root;
}

async function locationSheet() {
  return sheet({ title: "Allow location", build: ({ body, setFoot, close }) => {
    body.append(h("div.stack.gap-3", {}, h("div.avatar.avatar-md", { html: icon("pin"), style: { background: "var(--action-tint)", color: "var(--action-press)" } }), h("p", { text: "Sonic uses your location while you are online to match nearby trips and guide you on route. We do not track you when you are offline." })));
    setFoot(button("Allow location", { onClick: () => { store.update("permissions.location", "granted"); close(true); } }), button("Not now", { kind: "btn-ghost", onClick: () => close(false) }));
  } });
}
