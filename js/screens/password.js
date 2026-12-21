import { h, passwordField, button, toast, pageHeader, gateButton } from "../ui.js";
import { call, rules, passwordChecks } from "../api.js";

export default function () {
  const cur = passwordField({ label: "Current password", name: "cur" });
  const checks = h("ul.checklist");
  const paint = (v) => checks.replaceChildren(...passwordChecks(v).map((c) => h("li", { class: c.ok ? "ok" : "", text: c.label })));
  const pw = passwordField({ label: "New password", name: "new", autocomplete: "new-password", onInput: paint });
  paint("");
  const pw2 = passwordField({ label: "Confirm new password", name: "new2", autocomplete: "new-password" });
  const update = button("Update password", { onClick: async () => {
      if (!cur.value) cur.setError("Enter your current password");
      const e = rules.password(pw.value); pw.setError(e);
      const m = pw.value !== pw2.value ? "Passwords do not match" : ""; pw2.setError(m);
      if (!cur.value || e || m) return;
      await call(() => {}, { ms: 700 });
      toast("Password updated", { type: "success" }); history.back();
    } });
  gateButton(update, () => !!cur.value && !rules.password(pw.value) && pw2.value === pw.value);
  return h("div.stack", { style: { flex: 1, minHeight: 0 } }, pageHeader({ title: "Change password" }),
    h("div.content.stack.gap-4", {}, cur.el, pw.el, checks, pw2.el),
    h("div.footer-bar", {}, update));
}
