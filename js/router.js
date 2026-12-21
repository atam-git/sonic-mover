// Hash router with transition direction and per-screen cleanup.
import { closeAllOverlays } from "./ui.js";

const routes = [];
let current = null;
let host = null;
let guard = () => null;
let depth = 0;
const stackKey = "smr-depth";

export const route = (pattern, loader, opts = {}) => {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/:([\w]+)/g, (_, k) => (keys.push(k), "([^/]+)")) + "$");
  routes.push({ re, keys, loader, opts });
};

export const setGuard = (fn) => (guard = fn);
export const go = (path, { replace = false } = {}) => {
  if (replace) location.replace("#" + path);
  else location.hash = path;
};
export const back = (fallback = "/home") => {
  if (history.length > 1 && depth > 0) history.back();
  else go(fallback, { replace: true });
};
export const currentPath = () => location.hash.slice(1) || "/";

export function start(el) {
  host = el;
  window.addEventListener("hashchange", () => render());
  window.addEventListener("popstate", () => {});
  render(true);
}

export const refresh = () => render(false, true);

let renderToken = 0;
async function render(first = false, force = false) {
  const token = ++renderToken;
  let path = currentPath();
  const redirect = guard(path);
  if (redirect && redirect !== path) {
    location.replace("#" + redirect);
    return;
  }
  const [pathOnly, query] = path.split("?");
  const params = Object.fromEntries(new URLSearchParams(query || ""));
  let match = null;
  for (const r of routes) {
    const m = pathOnly.match(r.re);
    if (m) {
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      match = r;
      break;
    }
  }
  if (!match) return go("/home", { replace: true });

  closeAllOverlays();
  current?.cleanup?.();
  const prevPath = current?.path;
  const goingBack = history.state?.d != null && history.state.d < depth;
  depth = history.state?.d ?? depth + 1;
  if (history.state?.d == null) history.replaceState({ d: depth }, "");

  const view = document.createElement("div");
  view.className = "screen" + (match.opts.tabs ? " has-tabs" : "");
  const ctx = {
    params,
    path: pathOnly,
    cleanups: [],
    onCleanup(fn) { this.cleanups.push(fn); },
    go,
    back,
  };
  const screen = await match.loader();
  const node = await screen.default(ctx);
  // A newer navigation started while this one was loading: drop this one. Without this two screens end up stacked on top of each other.
  if (token !== renderToken) { ctx.cleanups.forEach((f) => f()); return; }
  view.append(node);
  const mood = node?.dataset?.mood;
  if (mood) view.dataset.mood = mood; else view.classList.add("plain");
  const phone = document.getElementById("phone");
  if (phone) phone.dataset.status = !mood || mood === "cream" || match.opts.tabs ? "dark" : "light";
  const old = host.querySelector(".screen");
  host.querySelectorAll(".screen").forEach((x) => { if (x !== old) x.remove(); });
  if (old && !force && !first) {
    old.classList.add(goingBack ? "leave-back" : "leave");
    view.classList.add(goingBack ? "enter-back" : "enter");
    host.append(view);
    setTimeout(() => old.remove(), 400);
  } else {
    old?.remove();
    host.append(view);
  }
  paintBars(view, !!mood);
  current = { path: pathOnly, cleanup: () => ctx.cleanups.forEach((f) => f()) };
  host.dispatchEvent(new CustomEvent("route", { detail: { path: pathOnly, tabs: !!match.opts.tabs } }));
}

// Installed app: the status bar takes the colour of whatever sits at the top of the screen, so the two blend like a native app.
function paintBars(view, hasHero) {
  const css = getComputedStyle(hasHero ? view : document.documentElement);
  const color = (hasHero ? css.getPropertyValue("--ground") : css.getPropertyValue("--bg")).trim();
  if (!color) return;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = color; m.removeAttribute("media"); });
  lastView = [view, hasHero];
}
let lastView = null;
document.addEventListener("themechange", () => { if (lastView) requestAnimationFrame(() => paintBars(...lastView)); });
