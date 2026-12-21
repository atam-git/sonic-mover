import { h, html } from "./ui.js";
import { icon } from "./icons.js";

// Animated checklist for the Dojah checks. Runs the items one by one.
// failAt is the index of the item that fails (or -1 for all pass). Resolves to { ok, failed }.
export function checkList(items) {
  const lis = items.map((t) => h("li", {}, h("span.dot", { html: icon("check") }), h("span", { text: t })));
  const el = h("ul.clist", { "aria-live": "polite" }, ...lis);
  const run = async (failAt = -1, ms = 750) => {
    for (let i = 0; i < lis.length; i++) {
      lis[i].className = "now";
      await new Promise((r) => setTimeout(r, ms));
      if (i === failAt) { lis[i].className = "bad"; lis[i].querySelector(".dot").innerHTML = icon("close"); return { ok: false, failed: i }; }
      lis[i].className = "done";
    }
    return { ok: true, failed: -1 };
  };
  return { el, run };
}
