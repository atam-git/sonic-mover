import { h, html, pageHeader, button } from "../ui.js";
import { icon } from "../icons.js";
import { SUPPORT } from "../mock-data.js";

const FAQ = [
  ["How long does verification take?", "Usually under 24 hours after you submit all 4 steps. We notify you when it is done."],
  ["Why was my identity check rejected?", "The reason is shown on the step. Common causes: blurry photo, expired ID, or a name that does not match your account. Retake it and submit again."],
  ["How do I get paid?", "Your earnings land in your Sonic balance after each delivery. Withdraw to your verified bank account any time from ₦1,000."],
  ["What is the 4 digit code?", "The customer shows you a code at drop-off. Enter it to complete the delivery. Never share it earlier."],
  ["Can I cancel a delivery?", "Yes, but cancelling after pickup can affect your account. Pick a reason so we can help."],
];
export default function () {
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Help and support" }),
    h("div.content.stack.gap-4", {},
      h("div.row.gap-3", {}, h("a.btn.btn-primary", { href: "tel:" + SUPPORT.phone.replace(/\s/g, ""), style: { flex: 1, color: "#fff" } }, html(icon("phone", "ico-sm")), "Call"), h("a.btn.btn-secondary", { href: "mailto:" + SUPPORT.email, style: { flex: 1, color: "var(--ink)" } }, html(icon("mail", "ico-sm")), "Email")),
      h("h3", { text: "Common questions" }),
      ...FAQ.map(([q, a]) => { const d = h("details.card", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("summary", { style: { fontWeight: 700, color: "var(--ink)", cursor: "pointer", listStyle: "none" }, text: q }), h("p.small.muted.mt-2", { text: a })); return d; })));
}
