import { h, html, pageHeader, statusChip } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { ago } from "../format.js";

export default function () {
  const sec = store.get().account.sections;
  const item = (ic, title, s, path) => {
    const m = { verified: ["success", "Verified"], pending: ["warning", "In review"], rejected: ["danger", "Needs fixing"], not_submitted: ["", "Not done"] }[s.status];
    return h("button.list-row", { onclick: () => go(path) }, h("div.lead.tint-" + (m[0] === "warning" ? "action" : m[0] || "info"), { html: icon(ic) }), h("div.grow", {}, h("div.title", { text: title }), s.reason ? h("div.sub", { style: { color: "var(--deep)" }, text: s.reason }) : s.rejected_at ? h("div.sub", { text: ago(s.rejected_at) }) : null), m[0] ? statusChip(m[0], m[1]) : html(icon("chevron", "ico-sm")));
  };
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Identity documents" }),
    h("div.content.stack.gap-4", {}, h("div.list", {}, item("id", "Government ID", sec.documents, "/verify/identity"), item("user", "Personal details", sec.personal_info, "/verify/identity"), item("selfie", "Selfie with ID", sec.id_confirmation, "/verify/selfie")), h("p.small.muted", { text: "Your ID and selfie are encrypted. We use them only to confirm who you are." })));
}
