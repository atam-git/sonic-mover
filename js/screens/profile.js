import { avatarProps } from "../avatar.js";
import { h, html, field, button, toast, pageHeader, confirmDialog, gateButton } from "../ui.js";
import { icon } from "../icons.js";
import * as store from "../store.js";
import { call, rules } from "../api.js";
import { initials } from "../format.js";
import { SUPPORT } from "../mock-data.js";

// Backend: editing name or birth date on a verified account resets personal_info to review. Photo locked after KYC.
export default function () {
  const s = store.get(), d = s.driver;
  const verified = s.account.sections.personal_info.status === "verified";
  const first = field({ label: "First name", name: "first", value: d.first_name, validate: rules.required("First name") });
  const last = field({ label: "Last name", name: "last", value: d.last_name, validate: rules.required("Last name") });
  const email = field({ label: "Email", name: "email", value: d.email, readonly: true });
  const phone = field({ label: "Phone", name: "phone", value: d.phone, readonly: true });
  const save = button("Save changes", { onClick: async () => {
    first.setError(rules.required("First name")(first.value)); last.setError(rules.required("Last name")(last.value));
    if (first.ctl.classList.contains("invalid") || last.ctl.classList.contains("invalid")) return;
    const changed = first.value !== d.first_name || last.value !== d.last_name;
    if (!changed) return toast("Nothing changed");
    if (verified) { const ok = await confirmDialog({ title: "Change your name?", message: "Your name is part of your verified identity. Changing it sends your identity back for review, and you cannot go online until it passes.", confirmLabel: "Change and re-verify", icon: "alert", tone: "warning" }); if (!ok) return; }
    await call(() => {}, { ms: 700 });
    store.set((x) => ({ ...x, driver: { ...x.driver, first_name: first.value, last_name: last.value, name: `${first.value} ${last.value}` } }));
    if (verified) store.setSection("personal_info", "pending"); // backend sets driver.is_verified false: personal info only
    toast("Profile updated", { type: "success" });
    history.back();
  } });
  gateButton(save, () => first.valid && last.valid && (first.value !== d.first_name || last.value !== d.last_name));
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Profile" }),
    h("div.content.stack.gap-4", {}, h("div.center.stack.gap-2", { style: { alignItems: "center" } }, h("div.avatar.avatar-lg", { ...avatarProps() }), h("span.small.muted", { text: "Your profile photo is your verification selfie." })),
      first.el, last.el, email.el, phone.el, h("p.small.muted", { text: `To change your email or phone, contact ${SUPPORT.email}.` })),
    h("div.footer-bar", {}, save));
}
