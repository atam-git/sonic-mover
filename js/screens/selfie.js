import { h, html, button, toast } from "../ui.js";
import { icon } from "../icons.js";
import { stepLayout } from "./_step.js";
import * as store from "../store.js";
import { call } from "../api.js";
import { go } from "../router.js";

export default function () {
  let shot = false;
  const view = h("div.viewfinder", { style: { borderRadius: "20px", minHeight: "320px", flex: "none" } });
  const paint = () => {
    view.replaceChildren(shot ? h("div.center.stack.gap-2", { style: { color: "#fff", alignItems: "center" } }, html(icon("shieldcheck", "ico-lg")), h("b", { text: "Looks good" })) : h("div.frame.oval"), h("div.hint", { text: shot ? "Photo captured" : "Face in the oval. Hold your ID next to your face." }));
  };
  paint();
  const label = document.createTextNode("Take photo");
  const retake = h("button.btn.btn-ghost.hidden", { type: "button", text: "Retake", onclick: () => { shot = false; paint(); label.textContent = "Take photo"; retake.classList.add("hidden"); } });
  const btn = button(label, { icon: "camera", onClick: async () => {
    if (!shot) { await call(() => {}, { ms: 600 }); shot = true; paint(); label.textContent = "Submit selfie"; retake.classList.remove("hidden"); return; }
    await call(() => {}, { ms: 900 });
    store.setSection("id_confirmation", "pending");
    toast("Selfie submitted", { type: "success" });
    go("/verify/bank", { replace: true });
  } });
  return stepLayout("selfie", {
    body: h("div.stack.gap-4", {}, view, h("ul.checklist", {}, ...["Face and ID both readable", "No sunglasses or hats", "Bright, even light"].map((t) => h("li", { class: "ok", text: t })))),
    footer: [btn, retake],
  });
}
