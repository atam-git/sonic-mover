import { h, button } from "../ui.js";
import { authLayout, demoHint } from "./_auth.js";
import { go } from "../router.js";
import * as store from "../store.js";

// Backend (reset-password-request) emails a reset LINK with a token valid for 5 minutes.
// There is no code to type, so this screen only tells the driver to open the email.
export default function () {
  const p = store.get().session.pending || { email: "your email" };
  const open = button("Open the link in my email", { kind: "btn-ghost", onClick: () => go("/forgot/reset", { replace: true }) });
  return authLayout({
    small: "check your", mood: "deep", kick: "Almost there", title: "email",
    subtitle: `We sent a reset link to ${p.email}. It works for 5 minutes.`,
    body: h("div.stack.gap-4", {}, h("p.small.muted", { text: "Open the link on this phone to choose a new password." }), demoHint("Prototype: tap the button to act as the link opening.")),
    footer: open,
  });
}
