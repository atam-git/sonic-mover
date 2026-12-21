import { h, html, sheet, button } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { heroScreen } from "../hero.js";
import { STEPS, STATE_CHIP, LOCK_REASON, nextStep } from "../verify-meta.js";
import { ago } from "../format.js";
import { SUPPORT } from "../mock-data.js";

const timeline = (done) => h("ol.tl", {},
  h("li.d", {}, h("span.n", { html: icon("check") }), h("div", {}, h("b", { text: "Details sent" }), h("span.s", { text: "All four steps submitted" }))),
  h("li" + (done ? ".d" : ".a"), {}, h("span.n", { html: done ? icon("check") : "" }), h("div", {}, h("b", { text: "In review" }), h("span.s", { text: "Our team checks them in about 24 hours" }))),
  h("li" + (done ? ".d" : ""), {}, h("span.n", { html: done ? icon("check") : "" }), h("div", {}, h("b", { text: "Verified" }), h("span.s", { text: "We will notify you the moment it is done" }))));

export default function (ctx) {
  const holder = h("div.stack", { style: { flex: 1, minHeight: 0 } });
  const paint = () => {
    const s = store.get();
    const view = store.stepsView(s);
    const { done, total } = store.progress(s);
    const st = s.account.standing;
    const next = nextStep(s);
    const fixing = view.find((x) => x.state === "needs_fixing");
    let mood = "red", small = "four steps to", big = "get on the road", kick = `${done} of ${total} verified`, sub = "Do them in order. Progress saves, so you can stop and come back.";
    if (st === "pending_review") { mood = "ink"; small = "your details are"; big = "in review"; kick = "Submitted"; sub = "Usually under 24 hours. We will notify you."; }
    else if (st === "action_required" && fixing) { mood = "cream"; small = "almost there,"; big = "fix one thing"; kick = "Action needed"; sub = "Fix the highlighted step. Everything else is fine."; }
    else if (st === "active") { mood = "green"; small = "you are"; big = "verified"; kick = "All 4 steps done"; sub = "You can go online and accept deliveries."; }
    const open = (x) => {
      if (x.state === "locked") return sheet({ title: "Not yet", build: ({ body, setFoot, close }) => { body.append(h("p", { text: LOCK_REASON[x.id] })); setFoot(button("Got it", { onClick: close })); } });
      go(STEPS[x.id].path);
    };
    const cards = view.map((x) => {
      const m = STEPS[x.id];
      const [tone, label] = STATE_CHIP[x.state];
      const num = x.state === "verified" ? icon("check") : x.state === "needs_fixing" ? icon("alert") : x.state === "under_review" ? icon("clock") : x.state === "locked" ? icon("lock") : String(m.n);
      return h("button.step-card.s-" + x.state, { onclick: () => open(x), "aria-label": `${m.title}, ${label}` },
        h("div.num", { html: num }),
        h("div", {}, h("div.bold", { style: { color: "var(--ink)" }, text: m.title }), h("div.small.muted", { text: x.state === "locked" ? "Unlocks after the step before" : x.state === "verified" ? "Done" : `${m.why.split(".")[0]}.` }), x.state === "not_started" || x.state === "in_progress" ? h("div.tiny.muted.mt-2", { text: `About ${m.time}` }) : null),
        tone ? h("span.chip.chip-" + tone, { text: label }) : html(icon("chevron", "ico-sm")),
        x.state === "needs_fixing" ? h("div.reason", {}, h("b", { text: "What to fix: " }), x.reason || "Please resubmit this step.", x.rejected_at ? h("div.tiny.mt-2", { text: `Reviewed ${ago(x.rejected_at)}` }) : null) : null);
    });
    const body = h("div.stack.gap-4", {},
      st === "pending_review" ? timeline(false) : null,
      ...cards,
      st !== "active" ? h("div.card.stack.gap-2", { style: { background: "var(--field)", boxShadow: "none" } }, h("h4", { text: "Why this order?" }), h("p.small.muted", { text: "Your vehicle type picks the ID check. The selfie is matched to that ID. Bank goes last so we can match the account name to you." })) : null,
      h("div.row.gap-3", {}, html(icon("help")), h("div.grow", {}, h("div.bold", { style: { color: "var(--ink)" }, text: "Stuck?" }), h("div.small.muted", { text: `${SUPPORT.phone} · ${SUPPORT.email}` })), h("a", { href: "#/help", text: "Help" })));
    const footer = st === "active" ? button("Back to home", { onClick: () => go("/home") }) : next ? button(next.state === "needs_fixing" ? "Fix it now" : next.state === "in_progress" ? "Continue" : `Start: ${STEPS[next.id].title}`, { onClick: () => open(next) }) : null;
    holder.replaceChildren(heroScreen({ mood, kick, small, big, sub, onBack: () => ctx.go("/home"), body, footer }));
    holder.dataset.mood = mood;
    const sc = holder.closest(".screen");
    if (sc) sc.dataset.mood = mood;
  };
  paint();
  ctx.onCleanup(store.subscribe(paint));
  return holder;
}
