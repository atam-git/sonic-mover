import { h, field, button, gateButton } from "../ui.js";
import { authLayout } from "./_auth.js";
import { call, rules, friendly } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

export default function () {
  const email = field({ label: "Email", name: "email", type: "email", inputmode: "email", autocomplete: "email", validate: rules.email });
  const send = button("Send reset link", { onClick: async () => {
      const e = rules.email(email.value); email.setError(e); if (e) return;
      try { await call(() => {}); store.update("session.pending", { kind: "reset", email: email.value }); go("/forgot/otp"); } catch (x) { email.setError(friendly(x)); }
    } });
  gateButton(send, () => email.valid);
  return authLayout({
    small: "no wahala,", kick: "Password help", title: "reset it",
    subtitle: "Enter your email. We email you a link so you can choose a new password.",
    body: email.el,
    footer: send,
  });
}
