// Pull down at the top of a list to refresh. The browser's own pull-to-refresh does not work here because the page itself
// does not scroll (the app scrolls inside the phone frame), so this does it in the app. Real app: re-fetch account status, orders, wallet.
import { refresh } from "./router.js";
import { h, html, toast } from "./ui.js";
import { icon } from "./icons.js";

const TRIGGER = 70, MAX = 120;

export function enablePullRefresh(app, phone) {
  const chip = h("div.ptr", { "aria-hidden": "true" }, h("span.ptr-ico", { html: icon("refresh") }));
  phone.append(chip);
  let list = null, y0 = 0, dy = 0, busy = false;

  const scroller = (el) => {
    const c = el.closest(".content, .scroll");
    if (!c || !app.contains(c)) return null;
    if (app.querySelector(".map-wrap")) return null; // trip screen: the map and sheet own the gestures
    if (el.closest("input, textarea, select, .slider, .sheet, .modal, .dialog")) return null;
    return c;
  };
  const show = (d, spin) => {
    chip.style.transform = `translate(-50%, ${Math.min(d, MAX) * 0.55}px) rotate(${d * 3}deg)`;
    chip.style.opacity = String(Math.min(1, d / TRIGGER));
    chip.classList.toggle("spin", !!spin);
  };
  const reset = () => { chip.style.transition = "transform .25s, opacity .25s"; show(0); setTimeout(() => (chip.style.transition = ""), 260); };

  app.addEventListener("touchstart", (e) => {
    if (busy || e.touches.length !== 1) return;
    list = scroller(e.target);
    if (list && list.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } else list = null;
  }, { passive: true });
  app.addEventListener("touchmove", (e) => {
    if (!list) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0 || list.scrollTop > 0) { dy = 0; show(0); return; }
    if (e.cancelable) e.preventDefault();
    show(dy);
  }, { passive: false });
  const end = async () => {
    if (!list) return;
    const go = dy >= TRIGGER;
    list = null;
    if (!go) return reset();
    busy = true;
    chip.style.transition = "transform .2s";
    chip.style.transform = "translate(-50%, 56px)";
    chip.classList.add("spin");
    await new Promise((r) => setTimeout(r, 900));
    await refresh();
    busy = false;
    reset();
    toast("Up to date", { type: "success", ms: 1400 });
  };
  app.addEventListener("touchend", end);
  app.addEventListener("touchcancel", () => { list = null; reset(); });
}
