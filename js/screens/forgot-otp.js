import { h, otpInput, button, toast, gateButton } from "../ui.js";
import { authLayout, demoHint } from "./_auth.js";
import { call } from "../api.js";
import { go } from "../router.js";
import * as store from "../store.js";

export default function () {
  const p = store.get().session.pending || { email: "your email" };
  const check = async (code) => {
    try { await call(() => { if (code !== "123456") throw new Error("bad"); }); go("/forgot/reset", { replace: true }); }
    catch { otp.error(); toast("That code is not correct.", { type: "error" }); }
  };
  const otp = otpInput(6, check);
  setTimeout(() => otp.focus(), 300);
  const cont = button("Continue", { onClick: () => check(otp.value.padEnd(6, "x")) });
  gateButton(cont, () => otp.value.length === 6);
  return authLayout({ small: "check your", mood: "deep", kick: "Almost there", title: "email", subtitle: `We sent a code to ${p.email}.`, body: h("div.stack.gap-4", {}, otp.el, demoHint("Use code 123456.")), footer: cont });
}
