import { h, html, button, pageHeader, statusChip, confirmDialog } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { go } from "../router.js";
import { VEHICLE_TYPES } from "../mock-data.js";
import { STATE_CHIP } from "../verify-meta.js";

export default function () {
  const s = store.get(), v = s.vehicle, sec = s.account.sections.vehicle;
  if (!v.type) return h("div.stack", { style: { flex: 1 } }, pageHeader({ title: "Vehicle" }), h("div.content.stack.gap-4", {}, h("div.empty", {}, h("div.art", { html: icon("car", "ico-lg") }), h("h3", { text: "No vehicle yet" }), h("p", { text: "Add your vehicle to start the setup." }), button("Add vehicle", { onClick: () => go("/verify/vehicle") }))));
  const t = VEHICLE_TYPES.find((x) => x.id === v.type);
  const label = sec.status === "verified" ? ["success", "Verified"] : sec.status === "rejected" ? ["danger", "Needs fixing"] : ["warning", "In review"];
  const r = (k, val) => h("div.row.between", { style: { padding: "12px 0", borderBottom: "1px solid var(--line)" } }, h("span.muted", { text: k }), h("b", { style: { color: "var(--ink)" }, text: val }));
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Vehicle" }),
    h("div.content.stack.gap-4", {}, h("div.card.row.gap-3", { style: { boxShadow: "inset 0 0 0 2px var(--line)" } }, h("div.avatar.avatar-md", { style: { background: "var(--blush)", color: "var(--red)" }, html: icon(t.icon) }), h("div.grow", {}, h("b", { style: { color: "var(--ink)" }, text: [v.brand, v.model].filter(Boolean).join(" ") || t.label }), h("div.small.muted", { text: t.label })), statusChip(label[0], label[1])),
      sec.reason ? h("div.banner.banner-danger", {}, html(icon("alert", "ico-sm")), sec.reason) : null,
      h("div.card", {}, ...[t.plate && r("Plate number", v.plate), t.year && r("Year", v.year), t.details !== "none" && r("Colour", v.color), t.image && r("Vehicle photo", v.photo ? "Added" : "Missing"), t.certificate && r("Papers", v.certificate || "Missing"), t.details === "none" && r("Details", "None needed")].filter(Boolean))),
    h("div.footer-bar", {}, button("Update vehicle", { kind: "btn-secondary", onClick: async () => { if (sec.status === "verified") { const ok = await confirmDialog({ title: "Update your vehicle?", message: "Changes are reviewed again. You can keep delivering while we review, unless something is rejected.", confirmLabel: "Continue" }); if (!ok) return; } go("/verify/vehicle"); } })));
}
