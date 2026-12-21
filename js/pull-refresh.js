// Pull down at the top of a list to refresh. The browser's own pull-to-refresh does not work here because the page itself
// does not scroll (the app scrolls inside the phone frame), so this does it in the app. Real app: re-fetch account status, orders, wallet.
import { refresh } from "./router.js";
import { h, html, toast } from "./ui.js";
import { icon } from "./icons.js";

const TRIGGER = 70, MAX = 120;

export function enablePullRefresh(app, phone, onHomeRefresh) {
  const chip = h("div.ptr", { "aria-hidden": "true" }, h("span.ptr-ico", { html: icon("refresh") }));
  phone.append(chip);
  let list = null, y0 = 0, x0 = 0, dy = 0, busy = false;

  // Not from: form fields, sliders, photo slots, the trip sheet (it owns its gestures) and the swipe-to-confirm slider.
  const NOT_HERE = "input, textarea, select, .slider, .slide, .photo-slot, .sheet-card, .grabber, .otp";
  // Any screen can be pulled. The nearest scrolling area decides: if it is not at its top, scroll instead. No scrolling area (welcome, maps): pull.
  const scroller = (el) => {
    if (el.closest(NOT_HERE)) return null;
    for (let n = el; n && n !== app; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY;
      if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return { scrollTop: 0 };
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
    if (list && list.scrollTop <= 0) { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; } else list = null;
    // Home has its chip below the status pill. Other screens have it at the top.
    chip.style.top = app.querySelector(".home-bottom") ? "calc(var(--safe-top) + 78px)" : "";
  }, { passive: true });
  app.addEventListener("touchmove", (e) => {
    if (!list) return;
    const dx = e.touches[0].clientX - x0;
    dy = e.touches[0].clientY - y0;
    // A sideways swipe (for example on the request cards) is not a pull
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { list = null; show(0); return; }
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
    if (app.querySelector(".home-bottom")) onHomeRefresh?.();
    busy = false;
    reset();
    toast("Up to date", { type: "success", ms: 1400 });
  };
  app.addEventListener("touchend", end);
  app.addEventListener("touchcancel", () => { list = null; reset(); });
}
