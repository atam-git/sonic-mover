import { h, passwordField, button, toast, gateButton } from "../ui.js";
import { authLayout } from "./_auth.js";
import { call, rules, passwordChecks } from "../api.js";
import { go } from "../router.js";

export default function () {
  const checks = h("ul.checklist");
  const paint = (v) => checks.replaceChildren(...passwordChecks(v).map((c) => h("li", { class: c.ok ? "ok" : "", text: c.label })));
  const pw = passwordField({ label: "New password", name: "pw", autocomplete: "new-password", onInput: paint });
  const pw2 = passwordField({ label: "Confirm new password", name: "pw2", autocomplete: "new-password" });
  paint("");
  const save = button("Save password", { onClick: async () => {
      const e = rules.password(pw.value); pw.setError(e);
      const m = pw.value !== pw2.value ? "Passwords do not match" : ""; pw2.setError(m);
      if (e || m) return;
      await call(() => {});
      toast("Password updated. Log in with your new password.", { type: "success" });
      go("/login", { replace: true });
    } });
  gateButton(save, () => !rules.password(pw.value) && pw2.value === pw.value);
  return authLayout({
    small: "fresh start,", mood: "deep", kick: "New password", title: "choose one",
    body: h("div.stack.gap-4", {}, pw.el, checks, pw2.el),
    footer: save,
  });
}
