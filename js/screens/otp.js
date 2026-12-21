import { h, otpInput, button, toast, gateButton } from "../ui.js";
import { authLayout, demoHint } from "./_auth.js";
import { call } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

export default function (ctx) {
  const pending = store.get().session.pending || { phone: "0803123457" };
  let left = 45, timer;
  const resend = h("button.btn.btn-ghost.btn-sm.btn-inline", { disabled: true });
  const paintResend = () => { resend.disabled = left > 0; resend.textContent = left > 0 ? `Resend code in ${left}s` : "Resend code"; };
  paintResend();
  timer = setInterval(() => { if (left > 0) { left--; paintResend(); } }, 1000);
  ctx.onCleanup(() => clearInterval(timer));
  resend.onclick = () => { left = 45; paintResend(); toast("New code sent", { type: "success" }); };
  const verify = async (code) => {
    try {
      await call(() => { if (code !== "123456") throw new Error("bad"); });
      store.update("session.pending", null);
      go("/signup/done", { replace: true });
    } catch { otp.error(); toast("That code is not correct. Try again.", { type: "error" }); }
  };
  const otp = otpInput(6, verify);
  setTimeout(() => otp.focus(), 300);
  const byEmail = pending.method === "email";
  const masked = byEmail ? (pending.email || "your email").replace(/^(.{2}).*(@.*)$/, "$1•••$2") : (pending.phone || "").replace(/^(\d{4})\d+(\d{2})$/, "$1•••••$2");
  const verifyBtn = button("Verify", { onClick: () => verify(otp.value.padEnd(6, "x")) });
  gateButton(verifyBtn, () => otp.value.length === 6);
  return authLayout({
    small: byEmail ? "check your email" : "check your phone", kick: "Step 2 of 2", mood: "deep", title: "enter the code",
    subtitle: `We sent a 6 digit code to ${masked}. It works for 5 minutes.`,
    body: h("div.stack.gap-4", {}, otp.el, h("div.row.between", {}, resend, h("a", { href: "#/signup", text: byEmail ? "Wrong email?" : "Wrong number?" })), demoHint("Use code 123456.")),
    footer: verifyBtn,
  });
}
