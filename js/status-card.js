// The single account status card. Replaces the three overlapping banners of the old app.
import { h, html } from "./ui.js";
import { icon } from "./icons.js";
import * as store from "./store.js";
import { STEPS, nextStep } from "./verify-meta.js";
import { go } from "./router.js";

export function statusCard() {
  const s = store.get();
  const st = s.account.standing;
  if (st === "active") return null;
  const { done, total } = store.progress(s);
  const next = nextStep(s);
  const view = store.stepsView(s);
  const fixing = view.find((x) => x.state === "needs_fixing");
  const dots = h("div.stepper-top", { style: { padding: "0" } }, ...view.map((x) => h("i", { class: x.state === "verified" ? "done" : x === next ? "now" : "" })));
  // Primary action comes from the backend notice.action, not from guessing.
  const notice = store.accountNotice(s);
  let tone = "action", title = notice.title, text = notice.message, cta = "Continue setup", ic = "shield", dest = "/verify";
  switch (notice.action) {
    case "wait": tone = "info"; cta = "See status"; ic = "clock"; break;
    case "fix_and_resubmit": tone = "danger"; cta = "Fix now"; ic = "alert"; title = fixing ? `Fix: ${STEPS[fixing.id].title}` : title; dest = fixing ? STEPS[fixing.id].path : "/verify"; break;
    case "contact_support": tone = "danger"; cta = "Contact support"; ic = "alert"; dest = "/help"; break;
    default: title = done === 0 ? notice.title : `${done} of ${total} steps done`; text = next ? `Next: ${STEPS[next.id].title}, about ${STEPS[next.id].time}.` : "Almost there."; cta = next ? `Continue: ${STEPS[next.id].short}` : "Continue setup"; dest = next ? next.state === "locked" ? "/verify" : STEPS[next.id].path : "/verify";
  }
  const open = () => go(dest);
  return h("button.card", { class: `card-tint-${tone}`, style: { width: "100%", textAlign: "left", display: "flex", flexDirection: "column", gap: "10px" }, onclick: open, "aria-label": title },
    h("div.row.gap-3", {}, h("div", { html: icon(ic), style: { color: `var(--${tone === "action" ? "action-press" : tone})` } }), h("div.grow", {}, h("div.bold", { style: { color: "var(--ink)" }, text: title }), h("div.small", { text, style: { color: "var(--text)" } }))),
    notice.action === "complete_setup" ? dots : null,
    h("div.row.between", {}, h("span.small.bold", { text: cta, style: { color: "var(--ink)" } }), html(icon("chevron", "ico-sm"))));
}
