import { h, html, field, passwordField, button, gateButton } from "../ui.js";
import { authLayout, socialButtons } from "./_auth.js";
import { call, rules, passwordChecks, friendly } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

export default function () {
  const first = field({ label: "First name", name: "first", autocomplete: "given-name", validate: rules.required("First name") });
  const last = field({ label: "Last name", name: "last", autocomplete: "family-name", validate: rules.required("Last name") });
  const email = field({ label: "Email", name: "email", type: "email", inputmode: "email", autocomplete: "email", validate: rules.email });
  const phone = field({ label: "Phone number", name: "phone", type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "0803 123 4567", validate: rules.phone, help: "We text a code to this number." });
  const checks = h("ul.checklist");
  const paintChecks = (v) => checks.replaceChildren(...passwordChecks(v).map((c) => h("li", { class: c.ok ? "ok" : "", text: c.label })));
  const pw = passwordField({ label: "Password", name: "password", autocomplete: "new-password", onInput: paintChecks });
  paintChecks("");
  const terms = h("input", { type: "checkbox" });
  const termErr = h("div.error.hidden", { text: "Accept the terms to continue" });
  const submit = button("Create account", {
    onClick: async () => {
      const errs = [[first, rules.required("First name")(first.value)], [last, rules.required("Last name")(last.value)], [email, rules.email(email.value)], [phone, rules.phone(phone.value)], [pw, rules.password(pw.value)]];
      errs.forEach(([f, e]) => f.setError(e));
      termErr.classList.toggle("hidden", terms.checked);
      if (errs.some(([, e]) => e) || !terms.checked) return;
      try {
        await call(() => {});
        store.update("session.pending", { kind: "signup", first: first.value, last: last.value, email: email.value, phone: phone.value });
        go("/otp");
      } catch (e) { pw.setError(friendly(e)); }
    },
  });
  gateButton(submit, () => first.valid && last.valid && email.valid && phone.valid && !rules.password(pw.value) && terms.checked);
  return authLayout({
    small: "oya,", kick: "New mover", title: "join Sonic",
    subtitle: "Two minutes. You verify your identity after.",
    body: h("form.stack.gap-4", { onsubmit: (e) => e.preventDefault() },
      h("div.row.gap-3", {}, h("div.grow", {}, first.el), h("div.grow", {}, last.el)), email.el, phone.el, pw.el, checks,
      h("label.check-row", {}, terms, h("span", {}, "I agree to the ", h("a", { href: "#/signup", text: "Terms" }), " and ", h("a", { href: "#/signup", text: "Privacy Policy" }), ".")), termErr, socialButtons()),
    footer: [submit, h("p.center.muted.small", {}, "Already a mover? ", h("a", { href: "#/login", text: "Log in" }))],
  });
}
