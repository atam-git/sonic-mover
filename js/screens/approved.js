import { hasPhoto, PHOTO } from "../avatar.js";
import { h, html, button } from "../ui.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { heroScreen } from "../hero.js";
import { sealOk, star, burstPath } from "../shapes.js";
import { confetti } from "../confetti.js";
import { initials } from "../format.js";
import { openBadge } from "../badge.js";
import { icon } from "../icons.js";

// Approval celebration. Poster style from the reference. Backend: approval.show_modal then POST /driver/account-status/approval-seen.
export default function () {
  const d = store.get().driver;
  store.update("account.approval", { show_modal: false });
  setTimeout(() => confetti(), 900);
  const poster = h("div.poster", { style: { margin: "0 auto", width: "min(320px, 100%)" }, html: `
    <svg class="burst" viewBox="-100 -100 200 200"><path d="${burstPath(12, 100, 64)}"/></svg>
    <span class="spark" style="left:12%;top:40%">${star("#fff")}</span><span class="spark" style="left:82%;top:56%;animation-delay:.6s">${star("#12B76A")}</span>
    <div class="pbar"><img src="assets/img/logo-white.png" alt="Sonic"><span class="tag"><i></i>Verified mover</span></div>
    <div class="top"><span class="small">you're</span><span class="big">verified</span></div>
    <div class="face"><div class="c">${hasPhoto() ? `<img src="${PHOTO}" alt="" style="width:100%;height:100%;object-fit:cover">` : initials(d.name)}</div><span class="seal">${sealOk()}</span></div>
    <div class="who"><span class="name">${d.name}</span><span class="role">Mover, Lagos</span>
      <div class="st"><div><b>${d.trips}</b><span>Trips</span></div><div><b>${d.rating}</b><span>Rating</span></div><div><b>${new Date(d.since).getFullYear()}</b><span>Mover since</span></div></div></div>
    <span class="shine"></span>` });
  return heroScreen({ mood: "red", back: false, bare: true, body: h("div.stack.gap-4.scroll", { style: { flex: 1, minHeight: 0, padding: "8px 24px calc(24px + var(--safe-bottom))" } }, poster,
    h("div.stack.gap-2", {}, h("div.row.gap-2", {}, h("div.grow", { style: { display: "flex" } }, button("Go online", { kind: "btn-white", onClick: () => { store.set({ online: true }); go("/home", { replace: true }); } })), h("button.btn.badge-share", { type: "button", "aria-label": "Share my badge", html: icon("share"), onclick: openBadge })), h("button.btn.btn-ghost", { style: { color: "#fff" }, onclick: () => go("/home", { replace: true }), text: "Not now" }))) });
}
