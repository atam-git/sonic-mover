import { h, field, passwordField, button, toast, gateButton } from "../ui.js";
import { authLayout, socialButtons } from "./_auth.js";
import { call, rules, friendly, ApiError } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

export default function () {
  const email = field({ label: "Email", name: "email", type: "email", inputmode: "email", autocomplete: "email", placeholder: "you@example.com", value: "chinedu.okafor@example.com", validate: rules.email });
  const pw = passwordField({ label: "Password", name: "password", value: "Password1", placeholder: "Your password" });
  const submit = button("Log in", {
    onClick: async () => {
      const e1 = rules.email(email.value);
      email.setError(e1);
      if (e1 || !pw.value) return pw.value ? null : pw.setError("Enter your password");
      try {
        await call(() => { if (pw.value === "wrong") throw new ApiError("AUTH", "Email or password is not correct."); });
        store.update("session.loggedIn", true);
        go("/home", { replace: true });
      } catch (e) {
        pw.setError(friendly(e));
      }
    },
  });
  gateButton(submit, () => email.valid && !!pw.value);
  return authLayout({
    back: false,
    small: "welcome back,", kick: "Mover log in", title: "log in",
    subtitle: "See your trips and earnings.",
    body: h("form.stack.gap-4", { onsubmit: (e) => { e.preventDefault(); submit.click(); } }, email.el, pw.el,
      h("div", { style: { textAlign: "right" } }, h("a", { href: "#/forgot", text: "Forgot password?" })), socialButtons()),
    footer: [submit, h("p.center.muted.small", {}, "New to Sonic? ", h("a", { href: "#/signup", text: "Create an account" }))],
  });
}
